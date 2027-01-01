#!/usr/bin/env python3
"""suara_kelabba.py OUT.wav : synthesised sound effects (numpy only), 48 kHz stereo, 150 s. Times are VO seconds + 1."""
import sys,wave,numpy as np
SR=48000; DUR=150; N=SR*DUR; out=np.zeros((N,2)); R=np.random.default_rng(7)
T=lambda d:np.arange(int(d*SR))/SR
def band(x,lo,hi):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); X*=1/(1+(lo/np.maximum(f,1))**4)/(1+(f/hi)**4); return np.fft.irfft(X,len(x))
def noise(d,lo,hi): y=band(R.normal(0,1,int(d*SR)),lo,hi); return y/np.abs(y).max()
def add(n,x,g=1,pan=0):
    i=int((n+1)*SR); 
    if i<0: x=x[-i:]; i=0
    x=x[:N-i]; out[i:i+len(x),0]+=x*g*(1-max(0,pan)); out[i:i+len(x),1]+=x*g*(1+min(0,pan))
def whoosh(d=.8): t=T(d); return noise(d,250,3200)*np.sin(np.pi*t/d)**2.4
def bell(f,d=1.8,h=((1,1),(2.01,.5),(3.02,.22),(4.1,.1))): t=T(d); return sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-t*(2.4+k)) for k,a in h)
def pop(f=520): t=T(.13); return np.sin(2*np.pi*(f*t+900*t*t))*np.exp(-t*34)
def boom(d=1.5): t=T(d); return np.sin(2*np.pi*(46*t+16*(1-np.exp(-t*9))))*np.exp(-t*3.1)+.12*noise(d,60,500)*np.exp(-t*9)
def click(): t=T(.05); return noise(.05,900,6000)*np.exp(-t*130)
def step(): t=T(.16); return noise(.16,140,1300)*np.exp(-t*30)
def amb(d,lo,hi,sw=.25): t=T(d); e=np.minimum(1,np.minimum(t/1.2,(d-t)/1.2)); return noise(d,lo,hi)*e*(1-sw+sw*np.sin(2*np.pi*.17*t+1))
def drum(): t=T(.6); return np.sin(2*np.pi*(78*t+6*(1-np.exp(-t*22))))*np.exp(-t*8)+.15*noise(.6,200,1500)*np.exp(-t*50)
def gong(d=4): t=T(d); return sum(a*np.sin(2*np.pi*f*t+f)*np.exp(-t*k) for f,a,k in((112,1,.9),(168,.6,1.2),(224.5,.5,1.4),(301,.3,2),(452,.18,2.8)))*np.minimum(1,t/.012)
def shutter(): x=np.zeros(int(.2*SR)); c=click(); x[:len(c)]+=c; i=int(.075*SR); x[i:i+len(c)]+=c*.8; return x
for a in(7.35,16.2,38.25,53,93.7): add(a-.15,whoosh(),.34)
for a in(21.95,46.05,69.25,77.6,82.95,101.5,118.2,125.75): add(a-.1,whoosh(1.1),.16)
add(-1,amb(9,120,900),.22); add(4.7,boom(),.55); [add(4.8+.09*k,bell(1318*2**(p/12),1.2),.05) for k,p in enumerate((0,4,7,12))]
add(8.5,boom(),.45); add(7.4,amb(9,200,1500,.4),.10); add(10.3,pop(380),.35); add(11.2,pop(),.22)
for k,a in enumerate((17.4,18.3,19.5,20.7)): add(a,bell(523*2**((0,4,7,11)[k]/12)),.13)
add(24.35,boom(),.35); add(23.5,amb(3.4,150,900),.10)
add(28.4,amb(6,1500,7000,.1),.05); add(30.5,pop(),.25); add(33.4,bell(660),.12); add(36.7,pop(600),.25)
add(40.3,shutter(),.55); add(43.3,gong(),.16); add(43.8,bell(880,2.4),.06)
for a,f in((50.7,300),(51.8,380),(52.4,500)): add(a,drum(),.34); add(a,pop(f),.18)
add(54.5,step(),.4)
add(56.5,amb(13,300,2600,.1),.045)      # torch bed
for k in range(150): add(56.6+R.random()*12.4,click(),.02+.05*R.random(),R.random()-.5)
for a in(57.0,58.4,59.8,61.2,66.2,67.4,68.6): add(a,drum(),.30); add(a+.36,drum(),.16)
add(60,gong(),.18)
for k in range(8): add(62.5+k*.38,step(),.15)
add(66.7,bell(784,2.6),.07)
add(69.3,amb(14,180,1400,.75),.15); add(70.3,pop(),.22); add(75.9,pop(420),.24); add(76.7,pop(520),.24); add(77.9,gong(),.20)
for k in range(6): add(77.8+k*.42,step(),.12)
add(83.15,bell(440),.12); add(84.7,boom(.9),.40)
add(88.0,whoosh(.5),.18); add(88.95,drum(),.45); add(88.95,click(),.3); add(91.7,boom(.9),.28)
add(97.9,pop(420),.25); add(100.1,pop(620),.25)
add(101.4,amb(5.6,900,7500,.1),.20); add(101.4,amb(6.2,130,700,.5),.20)
for a in(102.9,104.6): t=T(2.2); add(a+.15,noise(2.2,40,240)*np.exp(-t*1.5)*np.minimum(1,t/.05),.42)
add(105.6,bell(660,2.4),.08); add(109.4,pop(),.22); add(111.0,bell(990),.07)
for k in range(4): add(113.9+k*.36,step(),.25)
for k in range(9): add(114.9+.17*k+.05*R.random(),step(),.10+.12*R.random(),.4)
add(114.6,pop(400),.22)
add(118.3,amb(7.4,120,900),.10); add(119.6,boom(),.40); [add(121.9+.12*k,bell(1046*2**(p/12),1.6),.045) for k,p in enumerate((0,4,7,12,16))]
add(126.7,pop(),.2); add(130.6,pop(620),.28)
M=132.6; add(M-.1,whoosh(),.22); [add(M+.7+.22*k,pop(430+40*k),.16) for k in range(7)]
C=M+7.75; add(C-.3,whoosh(),.28); add(C+.4,pop(),.25)
for a,f in((1.9,784),(3.7,988),(5.5,1175)): add(C+a,click(),.5); add(C+a+.03,bell(f),.13)
out/=max(1,np.abs(out).max()/.9)
with wave.open(sys.argv[1],'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype('<i2').tobytes())
print('sfx puncak',np.abs(out).max())
