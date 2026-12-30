"""Selected native1:1 evidence, without altering the approved sprite."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import json
R=Path(__file__).resolve().parents[1];P=R/'doc/evidencias/stonekeep-skel03-campanha'
records=json.loads((P/'fontes.json').read_text(encoding='utf8'))['records']
b=Image.new('RGB',(576,40+214*len(records)),'#202932');d=ImageDraw.Draw(b);f=ImageFont.truetype('C:/Windows/Fonts/arial.ttf',14)
d.text((10,10),'SKEL03 / campanha — fixtures controladas, recortes1:1',font=f,fill='white')
for row,r in enumerate(records):
 for col,side in enumerate(['jogador','inimigo-tecnico']):
  x=col*288;y=40+row*214;name='mif'+'-'.join(map(str,r['original']))+'-'+side+'.png'
  d.text((x+4,y),f"MIF{r['original']} / evento{r['eventId']} / {side}",font=f,fill='white')
  im=Image.open(P/name);assert im.size==(816,624);b.paste(im.crop((288,216,576,408)),(x,y+22))
b.save(P/'prancha-1x.png')
