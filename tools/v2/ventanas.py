# ventanas.py salida id… : pasa a audio solo 3 trozos de 11 s de cada toma, para que el oído la juzgue sin esperar a la canción entera
import sys,torch,soundfile as sf,os
torch.set_num_threads(int(os.environ.get('H','2')));torch.set_grad_enabled(False)
from diffusers import AutoencoderOobleck
D='/tmp/claude-0/s/762393244951/scratchpad/ace';v=AutoencoderOobleck.from_pretrained(D+'/xl/vae',torch_dtype=torch.float32).eval();O=sys.argv[1];os.makedirs(O,exist_ok=True)
for i in sys.argv[2:]:
    z=torch.load(f'{D}/lat/{i}.pt',weights_only=True);z=z if z.shape[1]==64 else z.transpose(1,2);N=z.shape[2]
    for k,f in enumerate((.3,.5,.76)):
        g=f'{O}/{i}-{k}-0.flac'
        if os.path.exists(g):continue
        a=int(N*f);y=v.decode(z[:,:,a:a+290]).sample[0][:,8*1920:-8*1920];y=y/max(1e-6,float(y.abs().max()))*.9;sf.write(g,y.T.numpy(),48000)
    print(i,flush=True)
