"""Technical contact sheets only; crops native captures1:1, never edits approved art."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import json, sys
R=Path(__file__).resolve().parents[1]
if '--table3' in sys.argv:
 O=R/'doc/evidencias/stonekeep-table3-campanha'
 rs=json.loads((O/'fontes.json').read_text(encoding='utf8'))['records']
 font=ImageFont.truetype('C:/Windows/Fonts/arial.ttf',13)
 panel=Image.new('RGB',(1200,610),'#202a33');d=ImageDraw.Draw(panel)
 d.text((12,10),'TABLE3 / CAMPANHA — recortes nativos 1:1; imagem e contrato aprovados; teste manual integrado pendente',font=font,fill='white')
 for row,side in enumerate(['norte','sul']):
  for i,r in enumerate(rs):
   f=O/('mif'+'-'.join(map(str,r['original']))+'-'+side+'.png');im=Image.open(f);assert im.size==(816,624)
   x=i*240;y=42+row*280
   d.text((x+4,y),side.upper()+' MIF'+str(tuple(r['original']))+' MV'+str(tuple(r['map015'])),font=font,fill='#f0d9ae')
   d.text((x+4,y+17),'IDs centro/oeste/leste '+ '/'.join(map(str,r['eventIds'])),font=font,fill='#ced8df')
   panel.paste(im.crop((288,192,528,432)),(x,y+36))
 panel.save(O/'comparacao-norte-sul.png');print('TABLE3 native 1:1 board; no artwork change');sys.exit(0)
O=R/'doc/evidencias/stonekeep-table1-campanha'
rs=json.loads((O/'fontes.json').read_text(encoding='utf8'))['records']
font=ImageFont.truetype('C:/Windows/Fonts/arial.ttf',13)
for side in ['norte','sul']:
 for start in [0,16]:
  group=rs[start:start+16]
  names=[O/('mif'+'-'.join(map(str,r['original']))+'-'+side+'.png')for r in group]
  if not all(p.exists()for p in names):
   if '--partial' in sys.argv:continue
   raise FileNotFoundError('Incomplete native captures; no blank placeholders accepted')
  panel=Image.new('RGB',(896,1000),'#17212a');d=ImageDraw.Draw(panel)
  d.text((10,9),'CONTATO TÉCNICO / '+side+' / recortes1:1 / ocorrências'+str(start+1)+'–'+str(start+len(group)),font=font,fill='white')
  for i,(r,p)in enumerate(zip(group,names)):
   x=i%4*224;y=40+i//4*240
   d.text((x+3,y),'MIF'+str(tuple(r['original']))+' '+str(tuple(r['map015']))+' '+str(r['eventIds'][0])+'/'+str(r['eventIds'][1]),font=font,fill='#f0ddab')
   im=Image.open(p).convert('RGB');assert im.size==(816,624)
   panel.paste(im.crop((320,200,544,416)),(x,y+20))
  panel.save(O/('contato-'+side+'-'+str(start+1)+'.png'))
  print('Reviewed panel prepared',side,start+1)
