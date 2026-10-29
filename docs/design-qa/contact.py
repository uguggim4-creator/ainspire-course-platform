from PIL import Image,ImageDraw
from pathlib import Path
p=Path('docs/design-qa/final')
for state in ['base','material','practice','base-grid','material-grid']:
 files=[p/f'{n}-{w}-{state}.png' for w in [1440,390] for n in ['a-focus-theater','b-study-notebook','c-curriculum-sidebar','d-calm-steps','e-studio-editorial']]
 canvas=Image.new('RGB',(2000,1400),'#bbb');draw=ImageDraw.Draw(canvas)
 for i,f in enumerate(files):
  im=Image.open(f);im.thumbnail((390,650));x=(i%5)*400;y=(i//5)*700;canvas.paste(im,(x,y+20));draw.text((x,y),f.stem,fill='black')
 canvas.save(p/f'contact-{state}.jpg')
