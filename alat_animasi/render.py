#!/usr/bin/env python3
"""render.py BIN MAP OUTDIR FRAMES PROCS THREADS [chunk ...]: renders frames in chunks of 75 to near-lossless H.264 plus anchors (.npy). Finished chunks are skipped."""
import sys,os,subprocess,numpy as np
from concurrent.futures import ThreadPoolExecutor
B,M,O,N,P,T=sys.argv[1:7]; N=int(N); C=75; W,H=1080,1920; S=W*H*4; os.makedirs(O,exist_ok=True)
only=[int(x) for x in sys.argv[7:]]
def job(k):
    out=f'{O}/{k:03d}'
    if os.path.exists(out+'.npy') and os.path.exists(out+'.mkv'): return
    a,b=k*C,min(N,(k+1)*C); e=dict(os.environ,LP_NUM_THREADS=T,OMP_NUM_THREADS='2')
    r=subprocess.Popen([B,M,str(a),str(b)],stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,env=e)
    f=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',f'{W}x{H}','-r','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','11','-pix_fmt','yuv444p','-threads','2',out+'.tmp.mkv'],stdin=subprocess.PIPE)
    A=[]
    for i in range(b-a):
        d=r.stdout.read(S+96)
        if len(d)<S+96: raise RuntimeError(f'chunk {k} stopped at {i}')
        f.stdin.write(memoryview(d)[:S]); A.append(np.frombuffer(d[S:],np.float32))
    f.stdin.close(); f.wait(); r.wait(); os.rename(out+'.tmp.mkv',out+'.mkv'); np.save(out+'.npy',np.array(A)); print('chunk',k,'ok',flush=True)
K=only or range((N+C-1)//C)
with ThreadPoolExecutor(int(P)) as ex: list(ex.map(job,K))
