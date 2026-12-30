#!/usr/bin/env python3
"""susun.py BGDIR OUTDIR FRAMES [chunk ...] : titles, labels, bilingual subtitles, watermark, SUMBER and CTA over the rendered scenes."""
import sys,os,subprocess,json,math,numpy as np,skia
from concurrent.futures import ProcessPoolExecutor
D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D)
from segs_kelabba import SEG
W,H=1080,1920; C=75; MAIN=132.6
TF={k:skia.Typeface.MakeFromFile(f'{D}/huruf/{k}.ttf') for k in('Judul','Tebal','Sedang','Miring')}
F=lambda k,s:skia.Font(TF[k],s)
cl=lambda x,a=0.,b=1.:max(a,min(b,x)); U=lambda n,a,b:cl((n-a)/(b-a)); eo=lambda x:1-(1-x)**3
def back(x): x=cl(x)-1; return 1+x*x*(2.2*x+1.2)
def P(col,a=1.,**k): return skia.Paint(AntiAlias=True,Color=skia.Color(*col,int(255*cl(a))),**k)
GOLD=(255,205,64); WH=(255,255,255); BK=(10,8,12); BOX=[]
def text(c,s,x,y,k,z,col=WH,a=1.,ol=.13,al='c',sh=True,grad=None):
    f=F(k,z); w=f.measureText(s); x0=x-(w/2 if al=='c' else w if al=='r' else 0)
    if sh and a>.02: c.drawString(s,x0,y+z*.05,f,P((0,0,0),a*.55,MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,z*.09)))
    if ol: c.drawString(s,x0,y,f,P(BK,a,Style=skia.Paint.kStrokeAndFill_Style,StrokeWidth=z*ol,StrokeJoin=skia.Paint.kRound_Join))
    p=P(col,a)
    if grad: p.setShader(skia.GradientShader.MakeLinear([(0,y-z*.75),(0,y+z*.05)],[skia.Color(*g,int(255*cl(a))) for g in grad]))
    c.drawString(s,x0,y,f,p); return x0,x0+w
G=[(255,240,180),(240,165,50)]
def title(c,n,a,b,s,y,z,sub=None,k='Judul',grad=G,x=540,sy=None):
    if n<a or n>b: return
    al=U(n,a,a+.25)*U(n,b,b-.25); q=back(U(n,a,a+.45)); f=F(k,z); w=f.measureText(s); z=min(z,z*980/w)
    c.save(); c.translate(x,y); c.scale(.8+.2*q,.8+.2*q); c.translate(-x,-y); text(c,s,x,y,k,z,WH,al,.12,grad=grad); c.restore()
    e=y+z*.1
    if sub: text(c,sub,x,y+z*.35+26,'Sedang',40,WH,al*U(n,a+.2,a+.5),.16); e=y+z*.35+36
    f=F(k,z); w=f.measureText(s); BOX.append((s,x-w/2,x+w/2,e))
def tag(c,n,a,b,s,p,col=GOLD,z=46):
    if n<a or n>b or p[2]<=0: return
    x,y=float(p[0]),float(p[1]); q=back(U(n,a,a+.4)); al=U(n,a,a+.2)*U(n,b,b-.2); f=F('Tebal',z); w=f.measureText(s); x=cl(x,w/2+60,W-w/2-60)
    c.save(); c.translate(x,y); c.scale(q,q); r=skia.Rect.MakeXYWH(-w/2-26,-z*1.15-26,w+52,z+34); c.drawRoundRect(r,18,18,P((18,14,22),al*.82)); c.drawRoundRect(r,18,18,P(col,al,Style=skia.Paint.kStroke_Style,StrokeWidth=4))
    t=skia.Path(); t.moveTo(-14,-18+8); t.lineTo(14,-10); t.lineTo(0,12); t.close(); c.drawPath(t,P(col,al)); c.drawString(s,-w/2,-32,f,P(WH,al)); c.restore()
def place(c,s,p,a,z=38):
    if a>0 and p[2]>0 and 90<p[0]<W-90 and 150<p[1]<1130: text(c,s,float(p[0]),float(p[1]),'Tebal',z,WH,a,.17)
WC={}
def wrap(s):
    if s in WC: return WC[s]
    L=[]; hot=False
    for ln in s.split('|'):
        T=[]
        for i,p in enumerate(ln.split('*')):
            if i: hot=not hot
            if p: T.append((p,hot))
        L.append(T)
    z=60
    while max(F('Tebal',z).measureText(''.join(p for p,_ in T)) for T in L)>950: z-=1
    WC[s]=(L,z); return L,z
def subs(c,n):
    for a,b,i,e in SEG:
        if a-.05<=n<b:
            L,z=wrap(i); al=U(n,a-.05,a+.1)*U(n,b,b-.08); q=.92+.08*back(U(n,a-.05,a+.22)); y=1282 if len(L)>1 else 1318
            c.save(); c.translate(540,1310); c.scale(q,q); c.translate(-540,-1310); f=F('Tebal',z)
            for k,T in enumerate(L):
                x=540-sum(f.measureText(p) for p,_ in T)/2; yy=y+k*(z+14)
                for p,_ in T: pass
                xx=x
                for p,h in T: c.drawString(p,xx,yy+4,f,P((0,0,0),al*.6,MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,7))); c.drawString(p,xx,yy,f,P(BK,al,Style=skia.Paint.kStrokeAndFill_Style,StrokeWidth=z*.17,StrokeJoin=skia.Paint.kRound_Join)); xx+=f.measureText(p)
                xx=x
                for p,h in T: c.drawString(p,xx,yy,f,P(GOLD if h else WH,al)); xx+=f.measureText(p)
            c.restore(); ze=38
            while F('Sedang',ze).measureText(e)>930: ze-=1
            text(c,e,540,y+(len(L)-1)*(z+14)+62,'Sedang',ze,(236,236,240),al,.17); return
def heart(x,y,s):
    p=skia.Path(); p.moveTo(x,y+s*.9); p.cubicTo(x-s*1.5,y-s*.1,x-s*.8,y-s*1.05,x,y-s*.35); p.cubicTo(x+s*.8,y-s*1.05,x+s*1.5,y-s*.1,x,y+s*.9); p.close(); return p
SRC=["Antara Kupang","Dinas Pariwisata & Kebudayaan|Kabupaten Sabu Raijua","Beritagar  •  Liputan6|Good News From Indonesia","KostaTV  •  Yapeka","G. Duggan & H. Hägerdal|Savu: History and Oral Tradition","Asian Textile Studies (Raijua)","Peta: Natural Earth|Musik: “Legends” – HoliznaCC0 (CC0)"]
def sumber(c,n):
    e=n-MAIN-.35
    if e<0: return
    a=U(e,0,.3)*U(n,MAIN+7.5,MAIN+7.15); q=eo(U(e,0,.5))
    c.drawRoundRect(skia.Rect.MakeXYWH(70,330,940,1010),44,44,P((12,9,16),a*.66)); r=skia.Rect.MakeXYWH(540-230*q,280,460*q,118); c.drawRoundRect(r,26,26,P((255,200,50),a)); 
    if q>.8: text(c,"SUMBER",540,364,'Tebal',74,(25,16,10),a,0,sh=False)
    for k,s in enumerate(SRC):
        g=eo(U(e,.35+k*.22,.75+k*.22)); y=500+k*108; x=140-60*(1-g); z=37
        LL=s.split('|'); z=37 if len(LL)==1 else 34
        c.drawCircle(x+24,y-12,27,P((255,200,50),a*g)); text(c,str(k+1),x+24,y+1,'Tebal',34,(25,16,10),a*g,0,sh=False); [text(c,q_,x+76,y+(j-(len(LL)-1)/2)*42,'Sedang',z,WH,a*g,.10,'l') for j,q_ in enumerate(LL)]
    text(c,"Tradisi lisan disampaikan sebagai “konon”.",540,1258,'Sedang',28,(215,210,220),a*U(e,2,2.5),.10); text(c,"Tokoh dan bentuk batu adalah ilustrasi.",540,1298,'Sedang',28,(215,210,220),a*U(e,2,2.5),.10)
HAND=None
def cta(c,n):
    global HAND
    e=n-MAIN-7.75
    if e<0: return
    if HAND is None: HAND=skia.Image.open(f'{D}/kelabba_maja/tangan.png')
    a=U(e,0,.3); q=back(U(e,.0,.5)); c.save(); c.translate(540,300); c.scale(q,q); c.translate(-540,-300)
    text(c,"Suka sejarah NTT?",540,285,'Tebal',82,WH,a,.14,grad=G); text(c,"Bantu kami terus bercerita!",540,365,'Tebal',50,WH,a,.16); c.restore()
    T1,T2,T3=1.9,3.7,5.5
    g=eo(U(e,.4,.9)); y=470+80*(1-g); r=skia.Rect.MakeXYWH(120,y,840,330); c.drawRoundRect(r.makeOffset(0,10),46,46,P((0,0,0),.4*g,MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,16))); c.drawRoundRect(r,46,46,P((250,247,240),.97*g))
    ig=skia.GradientShader.MakeLinear([(170,y+130),(290,y+20)],[skia.Color(250,170,60),skia.Color(220,50,120)]); p=P(WH,g); p.setShader(ig); c.drawCircle(232,y+90,62,p); text(c,"JM",232,y+108,'Tebal',50,WH,g,0,sh=False)
    text(c,"@jasmerah1946",318,y+82,'Tebal',42,(25,20,30),g,0,'l',False); text(c,"Sejarah & asal-usul NTT",318,y+126,'Sedang',30,(110,100,115),g,0,'l',False)
    # like
    l=e>T1; s=1+(.5*math.exp(-(e-T1)*5)*math.cos((e-T1)*14) if l else 0); c.save(); c.translate(230,y+245); c.scale(s,s); hp=heart(0,0,38); c.drawPath(hp,P((235,40,70) if l else (250,247,240),g)); c.drawPath(hp,P((235,40,70) if l else (60,50,65),g,Style=skia.Paint.kStroke_Style,StrokeWidth=6)); c.restore(); text(c,"SUKA",230,y+313,'Tebal',24,(60,50,65),g,0,sh=False)
    # follow
    fo=e>T2; s=1-.08*math.exp(-abs(e-T2)*14); c.save(); c.translate(535,y+245); c.scale(s,s); rr=skia.Rect.MakeXYWH(-195,-46,390,92); c.drawRoundRect(rr,46,46,P((60,160,90) if fo else (225,45,60),g)); text(c,"DIIKUTI" if fo else "IKUTI",-18 if fo else 0,15,'Tebal',42,WH,g,0,sh=False)
    if fo: k=skia.Path(); k.moveTo(105,0); k.lineTo(121,16); k.lineTo(150,-16); c.drawPath(k,P(WH,g,Style=skia.Paint.kStroke_Style,StrokeWidth=9,StrokeCap=skia.Paint.kRound_Cap,StrokeJoin=skia.Paint.kRound_Join))
    c.restore()
    co=e>T3; s=1+(.35*math.exp(-(e-T3)*5)*math.cos((e-T3)*13) if co else 0); c.save(); c.translate(850,y+240); c.scale(s,s); b=skia.Path(); b.addRoundRect(skia.Rect.MakeXYWH(-46,-38,92,66),24,24); b.moveTo(-24,24); b.lineTo(-30,50); b.lineTo(4,26); b.close(); c.drawPath(b,P((50,120,220) if co else (60,50,65),g)); [c.drawCircle(-20+20*k,-5,6,P(WH,g)) for k in range(3)]; c.restore(); text(c,"KOMENTAR",850,y+313,'Tebal',24,(60,50,65),g,0,sh=False)
    if l:
        for k in range(9):
            u=(e-T1)/1.6-k*.05
            if 0<u<1: c.drawPath(heart(230+60*math.sin(k*2.1+u*4)+(k-4)*16*u,y+215-330*u,14+7*(k%3)),P((240,60,90),(1-u)*.9))
    if co:
        v=eo(U(e,T3,T3+.4)); text(c,"Ceritakan versi daerahmu!",540,y+410,'Tebal',46,WH,v,.16,grad=G)
    # hand (fingertip at pixel 488,378 of the sprite)
    KP=[(.9,1000,1500),(T1-.12,240,y+262),(T1+.35,250,y+275),(T2-.12,560,y+262),(T2+.35,565,y+278),(T3-.12,860,y+262),(T3+.35,866,y+278),(T3+1.3,1000,1560)]
    if KP[0][0]<e<KP[-1][0]:
        i=max(j for j in range(len(KP)) if KP[j][0]<=e); A,B=KP[i],KP[i+1]; u=U(e,A[0],B[0]); u=u*u*(3-2*u); x=A[1]+(B[1]-A[1])*u; yy=A[2]+(B[2]-A[2])*u; pr=max(math.exp(-((e-t)/.09)**2) for t in(T1,T2,T3)); s=.92-.07*pr
        c.save(); c.translate(x,yy); c.rotate(-8); c.scale(s,s); c.drawImage(HAND,-488,-378,skia.SamplingOptions(skia.CubicResampler.Mitchell())); c.restore()
def overlay(c,t,A):
    n=t-1; an=A[3:24].reshape(7,3); BOX.clear(); hd=float(A[2]); sc=int(A[0])
    title(c,n,4.7,7.2,"LEMBAH SANG DEWA?",300,86)
    if sc==1:
        for i,s in enumerate(("SABU","RAIJUA","SUMBA","FLORES","TIMOR")): place(c,s,an[i],U(n,8.0,8.4)*(U(n,13.6,13.2) if i==0 else U(n,11.0,10.7)),46 if i<2 else 40)
        tag(c,n,11.2,16.1,"HAWU MEHARA",(an[5][0],an[5][1]-150,an[5][2]))
    title(c,n,8.5,11.2,"KELABBA MAJA",290,112,"Pulau Sabu, NTT")
    for a,b,s,g in((17.4,18.2,"MERAH",[(255,150,120),(215,50,30)]),(18.3,19.4,"PUTIH",[(255,255,255),(225,215,200)]),(19.5,20.6,"COKELAT",[(240,185,130),(160,95,50)]),(20.7,21.9,"UNGU",[(240,180,225),(165,80,140)])): title(c,n,a,b,s,330,128,k='Tebal',grad=g)
    title(c,n,24.35,26.55,"GRAND CANYON",230,98,"dari Nusa Tenggara Timur")
    hy=min(hd-34,240) if hd<3000 else 240
    title(c,n,30.5,32.65,"KELABBA = TANAH ABU",hy,60,k='Tebal'); title(c,n,33.4,34.9,"MAJA = NAMA DEWA",hy,60,k='Tebal')
    title(c,n,36.7,38.15,"VERSI LAIN: BATU PUTIH",240,64,k='Tebal')
    title(c,n,43.8,45.9,"TEMPAT BERSEMAYAM",260,76)
    if sc==8:
        for i,(a,s) in enumerate(((50.7,"BAPAK"),(51.8,"IBU"),(52.4,"ANAK"))): tag(c,n,a,53.0,s,an[i],z=44)
    title(c,n,60.0,62.25,"JULI  •  PURNAMA",250,88)
    title(c,n,70.3,72.2,"SIAPA MAJA?",300,104)
    title(c,n,72.8,74.9,"PULAU RAIJUA",290,96,"tetangga Pulau Sabu")
    if sc in(14,): tag(c,n,75.9,77.5,"BATU TUA",an[0]); tag(c,n,76.7,77.5,"SUMUR TUA",an[1])
    title(c,n,77.9,82.8,"KONON...",270,110)
    title(c,n,83.15,84.55,"BENARKAH?",300,110); title(c,n,84.7,86.0,"BELUM TENTU",300,104,k='Tebal',grad=[(255,190,170),(225,60,45)])
    e=n-88.0
    if 0<e<3.2:
        a=U(e,0,.25)*U(e,3.2,2.95); q=eo(U(e,0,.4)); y=130-40*(1-q); c.drawRoundRect(skia.Rect.MakeXYWH(150,y,780,250),26,26,P((246,234,205),a*.97)); text(c,"DAFTAR TAKLUKAN MAJAPAHIT",540,y+62,'Tebal',38,(70,35,20),a,0,sh=False); c.drawLine(190,y+86,890,y+86,P((120,75,45),a,StrokeWidth=3)); text(c,"Pulau Sabu",200,y+165,'Tebal',52,(60,40,30),a*U(e,.4,.7),0,'l',False); BOX.append(("daftar",150,930,y+250))
        v=back(U(e,.9,1.2))
        if v>0 and e>.9: c.save(); c.translate(720,y+155); c.rotate(-7); c.scale(v,v); c.drawRoundRect(skia.Rect.MakeXYWH(-170,-46,340,84),14,14,P((205,40,35),a,Style=skia.Paint.kStroke_Style,StrokeWidth=7)); text(c,"TIDAK ADA",0,14,'Tebal',46,(205,40,35),a,0,sh=False); c.restore()
    title(c,n,91.7,93.6,"BUKTI MASIH KURANG",290,68,k='Tebal',grad=[(255,190,170),(225,60,45)])
    title(c,n,97.9,99.5,"OKSIDA BESI → MERAH",250,62,k='Tebal',grad=[(255,170,140),(225,60,35)]); title(c,n,100.1,101.5,"LEMPUNG → PUTIH",250,66,k='Tebal',grad=[(255,255,255),(225,215,200)])
    title(c,n,105.4,107.5,"RIBUAN TAHUN",300,100)
    title(c,n,109.4,113.7,"JAGA UCAPAN",250,92,k='Judul'); title(c,n,114.6,118.0,"JAGA LANGKAH",250,92)
    title(c,n,119.6,125.4,"KELABBA MAJA",290,116,"Sabu Raijua, Nusa Tenggara Timur")
    title(c,n,126.7,130.4,"KAMU ORANG SABU?",280,84); title(c,n,130.6,132.5,"TULIS CERITAMU!",280,88)
    bad=[(s,round(b),round(hd)) for s,x0,x1,b in BOX if hd<3000 and b>hd-8 and b>0]
    subs(c,n); sumber(c,n); cta(c,n); text(c,"IG: @jasmerah1946",540,1893,'Sedang',30,WH,.72,.16,sh=False)
    if n<-.4: c.drawColor(skia.Color(0,0,0,int(255*U(n,-.5,-1))))
    if t>149.4: c.drawColor(skia.Color(0,0,0,int(255*U(t,149.4,149.95))))
    return bad
def frame(rgba,t,A):
    a=np.frombuffer(rgba,np.uint8).reshape(H,W,4).copy(); s=skia.Surface(a); bad=overlay(s.getCanvas(),t,A); s.flushAndSubmit() if hasattr(s,'flushAndSubmit') else None; return a,bad
def chunk(x):
    B,O,k,N=x; o=f'{O}/{k:03d}.mkv'; A=np.load(f'{B}/{k:03d}.npy'); log=[]
    r=subprocess.Popen(['ffmpeg','-v','error','-threads','1','-i',f'{B}/{k:03d}.mkv','-f','rawvideo','-pix_fmt','rgba','-'],stdout=subprocess.PIPE)
    w=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',f'{W}x{H}','-r','30','-i','-','-c:v','libx264','-preset','medium','-crf','19','-pix_fmt','yuv420p','-g','75','-threads','1','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-vf','scale=out_color_matrix=bt709:out_range=tv',o],stdin=subprocess.PIPE)
    for i in range(len(A)):
        t=(k*C+i)/30; a,bad=frame(r.stdout.read(W*H*4),t,A[i]); w.stdin.write(a.tobytes())
        if A[i][1]>1187: log.append(('kaki',round(t,2),float(A[i][1])))
        for b in bad: log.append(('judul',round(t,2),b))
    w.stdin.close(); w.wait(); return k,log
if __name__=='__main__':
    B,O,N=sys.argv[1:3]+[int(sys.argv[3])]; os.makedirs(O,exist_ok=True); K=[int(x) for x in sys.argv[4:]] or range((N+C-1)//C)
    with ProcessPoolExecutor(4) as ex:
        L=[]
        for k,l in ex.map(chunk,[(B,O,k,N) for k in K]): L+=l; print('susun',k,len(l),flush=True)
    json.dump(L,open(O+'/log.json','w')); print('pelanggaran:',len(L),L[:12])
