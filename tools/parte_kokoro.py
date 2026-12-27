"""Parte Kokoro-82M (kokoro-v1.0.onnx, Apache 2.0) en tres trozos, para poder dictarle el ritmo y las notas, y lo deja en 8 bits. Los trozos se guardan en voz/ cortados a menos de 25 MB."""
import sys
ent,mod,web=(sys.argv[1:]+['kokoro-v1.0.onnx','mod','web'][len(sys.argv)-1:])[:3]
import onnx,numpy as np,os
from onnx import numpy_helper as nh,helper as h
from onnx.utils import Extractor
m=onnx.load(ent);g=m.graph
D,F,N,R='/encoder/Clip_output_0','/encoder/F0_proj/Conv_output_0','/encoder/N_proj/Conv_output_0','/encoder/Div_output_0';T0,T1='/encoder/Transpose_output_0','/encoder/text_encoder/Transpose_2_output_0'
vi={v.name for v in g.value_info}
for n,s in((D,[1,None]),(F,[1,1,None]),(N,[1,1,None]),(R,[1,None]),(T0,[1,None,None]),(T1,[1,None,None])):
    if n in vi:
        for v in list(g.value_info):
            if v.name==n:g.value_info.remove(v)
    g.value_info.append(h.make_tensor_value_info(n,1,s))
E=Extractor(m)
cor={'rasgos':T0,'letra':T1,'dur':D,'alt':F,'fue':N,'d':R}
for f,i,o in(('A',['tokens','style','speed'],[R,T0,T1]),('B',[T0,'style',D],[F,N]),('C',[T1,'style',D,F,N],['audio'])):
    x=E.extract_model(i,o);gg=x.graph
    inv={v:k for k,v in cor.items()}
    for n in gg.node:
        for L in(n.input,n.output):
            for k,v in enumerate(L):
                if v in inv:L[k]=inv[v]
    for L in(gg.input,gg.output):
        for v in L:
            if v.name in inv:v.name=inv[v.name]
    del gg.value_info[:]
    onnx.save(x,f'{mod}/{f}f.onnx');tot=0;nn=[];peor=[]
    uso={}
    for n in gg.node:
        for k,v in enumerate(n.input):uso.setdefault(v,[]).append((n.op_type,k))
    for t in list(gg.initializer):
        if t.data_type!=1:continue
        w=nh.to_array(t)
        if w.size<3000 or w.ndim<2:continue
        mejor=None
        for ax in range(w.ndim):
            mx=np.abs(w).max(axis=tuple(j for j in range(w.ndim) if j!=ax),keepdims=True);mx[mx==0]=1e-9;q=np.clip(np.round(w/mx*127),-127,127);e=((q*mx/127-w)**2).sum()/((w**2).sum()+1e-20);coste=e*(1+w.shape[ax]*4/w.size)
            if w.shape[ax]*8<w.size and(mejor is None or coste<mejor[0]):mejor=(coste,ax,q.astype(np.int8),(mx/127).ravel().astype(np.float32),e)
        if mejor is None:continue
        _,ax,q,s,e=mejor;peor.append((10*np.log10(e+1e-20),w.shape,uso[t.name][0]));nm=t.name;gg.initializer.remove(t)
        a=nh.from_array(q,nm+'_q');b=nh.from_array(s,nm+'_s');z=nh.from_array(np.zeros(len(s),np.int8),nm+'_z');gg.initializer.extend([a,b,z]);nn.append(h.make_node('DequantizeLinear',[nm+'_q',nm+'_s',nm+'_z'],[nm],axis=ax))
    for n in reversed(nn):gg.node.insert(0,n)
    for n in gg.node:n.doc_string='';
    onnx.checker.check_model(x);onnx.save(x,f'{web}/{f}.onnx');print(f,os.path.getsize(f'{web}/{f}.onnx')/1e6,'MB',len(nn),'peores',sorted(peor,key=lambda z:-z[0])[:3])
