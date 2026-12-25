import subprocess, os
from PIL import Image
OUT='/home/claude/heavensmanual/apps/web/public/temple308'; os.makedirs(OUT,exist_ok=True)
names={**{i:f'ap{i}' for i in range(12)},12:'lord',13:'pila',14:'pilb',15:'braz',16:'bench',17:'whs',18:'whl',19:'rack',20:'scp',21:'beam',22:'pan',23:'book',24:'guf',25:'gub',26:'prb',27:'prs',28:'brp',29:'gal',30:'cgb',31:'cgf',32:'chair',33:'ruin'}
meta={}; tot=0
for i,n in names.items():
    yaw = str(-3.14159265/4) if i in (12,16) else '0' if i>12 else ('0.45' if i%2==0 else '-0.45')
    if i==33: yaw=str(-3.14159265/4)
    o=[int(x) for x in subprocess.check_output(['./st',str(i),'t.raw',yaw]).split()]
    im=Image.frombytes('RGBA',(o[0],o[1]),open('t.raw','rb').read()); bb=im.getbbox(); c=im.crop(bb)
    a=c.split()[3].point(lambda v:255 if v>0 else 0); rgb=c.convert('RGB').quantize(120 if n=='lord' else 72,method=Image.MEDIANCUT,dither=Image.Dither.NONE).convert('RGB'); q=Image.merge('RGBA',(*rgb.split(),a))
    p=q.quantize(colors=128,method=Image.FASTOCTREE,dither=Image.Dither.NONE); q.save(f'{OUT}/{n}.png'); s1=os.path.getsize(f'{OUT}/{n}.png'); 
    meta[n]=[c.width,c.height,o[2]-bb[0],o[3]-bb[1]]; tot+=s1
print(tot//1024,'KB')
open('/home/claude/heavensmanual/apps/web/src/temple308art.ts','w').write("/** 308차 12층 신전 · 하르덴의 형장 그림 (public/temple308/*.png — 2배 밀도로 구운 돌 조각): [폭, 높이, 발 x, 발 y] — 굽는 틀은 tools/bake308 */\nexport const ART308: Record<string, [number, number, number, number]> = {\n"+''.join(f"  {k}: [{', '.join(map(str,v))}],\n" for k,v in meta.items())+"};\n")
