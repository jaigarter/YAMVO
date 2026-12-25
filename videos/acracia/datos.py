import openpyxl,json,math
wb=openpyxl.load_workbook("datos.xlsx",read_only=True); P=[];top=[]
for s,ws in enumerate(wb):
    for r in ws.iter_rows(values_only=True):
        if isinstance(r[0],(int,float)) and isinstance(r[3],(int,float)):
            P.append([round(math.log10(r[2]),3),r[3],s]); top.append((r[3],str(r[1]).strip(),r[2],ws.title))
top.sort(reverse=True); print(len(P),top[:6]); json.dump(P,open("pts.json","w"),separators=(",",":"))
