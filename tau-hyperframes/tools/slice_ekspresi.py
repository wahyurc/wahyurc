# Potong lembar ekspresi-wajah-tau.png menjadi 20 PNG transparan di assets/ekspresi/.
# Jalankan dari folder tau-hyperframes/assets:  python3 ../tools/slice_ekspresi.py preview.png
from PIL import Image, ImageDraw, ImageFilter
import numpy as np, sys
from scipy import ndimage
im=Image.open('ekspresi-wajah-tau.png').convert('RGBA'); A=np.array(im)
cols=[(262,541),(553,836),(847,1135),(1147,1435),(1446,1735)]
rows=[(24,302),(388,645),(738,1010),(1106,1375)]
names=[['netral','senyum','senang','tertawa','antusias'],
       ['penasaran','berpikir','menganalisis','menemukan-ide','oh-begitu'],
       ['terkejut','kagum','takjub','khawatir','takut'],
       ['bingung','ragu','kecewa','frustrasi','lega']]
tiles=[]
for r,(y0,y1) in enumerate(rows):
  for c,(x0,x1) in enumerate(cols):
    t=A[y0:y1,x0:x1].copy(); rgb=t[...,:3].astype(int)
    mx=rgb.max(-1); mn=rgb.min(-1)
    bg=((mn>(175 if names[r][c]=="frustrasi" else 200))&((mx-mn)<30)) | (t[...,3]<128)
    lab,k=ndimage.label(bg)
    edge=set(np.unique(np.concatenate([lab[0],lab[:,0],lab[:,-1],lab[-1]])))-{0}
    sizes=ndimage.sum(np.ones_like(lab),lab,range(1,k+1))
    big={i+1 for i,s in enumerate(sizes) if s>(300 if names[r][c]=="frustrasi" else 2500)}
    outside=np.isin(lab,list(edge|big))
    # extra 1px erosion of the subject to kill the light fringe
    inside=ndimage.binary_erosion(~outside,iterations=1)
    alpha=Image.fromarray((inside*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.0))
    # bleed inside colours outward so soft edges are hair/skin coloured, not white
    _,(iy,ix)=ndimage.distance_transform_edt(~inside,return_indices=True)
    col=t[...,:3][iy,ix]
    out=Image.fromarray(col.astype(np.uint8)).convert('RGBA'); out.putalpha(alpha)
    out=out.crop(out.getbbox()); n=names[r][c]
    out.save(f'ekspresi/{n}.png'); tiles.append((n,out))
pv=Image.new('RGB',(1500,1280),(22,34,56)); d=ImageDraw.Draw(pv)
for i,(n,o) in enumerate(tiles):
  o2=o.copy(); o2.thumbnail((280,280)); x=(i%5)*300+10; y=(i//5)*320+5
  pv.paste(o2,(x,y),o2); d.text((x+5,y+290),n,fill=(255,255,255))
pv.save(sys.argv[1])
