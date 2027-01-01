#!/usr/bin/env python3
"""sampul_kelabba.py BIN MAP OUTDIR : Instagram and TikTok covers. All text stays inside y 240-1680 (the 3:4 profile grid crop)."""
import sys,subprocess,os,numpy as np,skia
from susun import text,F,P,GOLD,WH
W,H=1080,1920; N=W*H*4; B,M,O=sys.argv[1:4]; os.makedirs(O,exist_ok=True)
J=[('cover_instagram',[("DI LEMBAH INI, DILARANG",54,WH),("BERKATA KOTOR",104,GOLD)],262,[("Kelabba Maja, Pulau Sabu",(25,20,25)),("DIPERCAYA RUMAH DEWA",(200,30,45))],1455),
   ('cover_tiktok',[("LEMBAH DI PULAU SABU INI",52,WH),("DIPERCAYA SEBAGAI",52,WH),("RUMAH DEWA",118,GOLD)],250,[("Kelabba Maja, tempat ritual",(25,20,25)),("DI BULAN PURNAMA",(200,30,45))],1490)]
p=subprocess.Popen([B,M,'t','-200','-201'],stdout=subprocess.PIPE,stderr=subprocess.DEVNULL)
for name,T,y0,S,yb in J:
    a=np.frombuffer(p.stdout.read(N+96)[:N],np.uint8).reshape(H,W,4).copy(); a[:,:,3]=255; s=skia.Surface(a); c=s.getCanvas()
    z=[min(z,z*880/F('Tebal',z).measureText(t)) for t,z,_ in T]; h=sum(k*.98 for k in z)+18*(len(z)-1)+62
    r=skia.Rect.MakeXYWH(44,y0,992,h); c.drawRoundRect(r,26,26,P((16,12,22),.86)); c.drawRoundRect(r.makeInset(10,10),18,18,P(GOLD,1,Style=skia.Paint.kStroke_Style,StrokeWidth=3))
    y=y0+31
    for (t,_,col),k in zip(T,z): y+=k*.86; text(c,t,540,y,'Tebal',k,col,1,0); y+=k*.12+18
    r=skia.Rect.MakeXYWH(90,yb,900,176); c.drawRoundRect(r.makeOffset(0,6),22,22,P((0,0,0),.4,MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,10)))
    c.save(); c.clipRRect(skia.RRect.MakeRectXY(r,22,22),True); c.drawRect(r,P((252,250,248))); c.drawRect(skia.Rect.MakeXYWH(90,yb,16,176),P((200,30,45))); c.restore()
    text(c,S[0][0],548,yb+72,'Tebal',46,S[0][1],1,0,sh=False); text(c,S[1][0],548,yb+136,'Tebal',53,S[1][1],1,0,sh=False)
    text(c,"IG: @jasmerah1946",540,1885,'Sedang',32,WH,.9,.16,sh=False); print(name,'panel',y0,round(y0+h),'kotak',yb,yb+176)
    from PIL import Image; Image.fromarray(a[:,:,:3]).save(f'{O}/{name}.png')
