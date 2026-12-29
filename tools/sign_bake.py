"""Signature centrelines from sign.png: skeleton, then pen paths through hand placed waypoints. Prints/patches const SIGN in world.js.
Usage: python3 sign_bake.py <sign.png> <world.js> [preview.png]"""
import sys,re,numpy as np
from PIL import Image,ImageDraw
from skimage.morphology import skeletonize
from skimage.graph import route_through_array
from scipy import ndimage as nd
im=Image.open(sys.argv[1]).convert('RGB');im=im.resize((im.width*2,im.height*2),Image.LANCZOS);a=np.asarray(im).astype(float)
v=nd.gaussian_filter(a[...,0]*.6+a[...,1]*.4,1.6);m=v>62;m[:,:230]=0;m[:60]=0;m[640:]=0
sk=skeletonize(m);cost=np.where(sk,1.,np.where(m,60.,4000.));ys,xs=np.where(sk)
W=[ # line, pen path
(0,'299,555 561,164 477,524'),(0,'266,484 554,376'),(0,'640,192 558,454'),
(0,'574,426 583,372 620,357 638,390 622,405 610,425 583,436 574,428'),(0,'638,392 675,390 682,418 706,402 735,363'),(0,'735,363 706,360 677,386'),(0,'824,193 734,515'),
(0,'816,363 802,400 812,418 858,388 872,364'),(0,'862,385 870,415 940,392 978,305 1028,210 1035,185 1020,205 978,285 945,390 941,440 960,460 1040,402 1083,297 1130,215 1139,185 1120,205 1082,285 1044,400 1055,460 1110,421 1132,405 1150,365 1198,361 1193,388 1200,414 1270,404'),(0,'1132,412 1165,398 1193,386'),
(0,'1347,195 1265,431'),(0,'1272,408 1300,395 1335,363 1350,390 1364,418 1432,383'),
(1,'1543,556 1808,165 1726,526'),(1,'1511,482 1792,379'),(1,'1858,300 1875,292 1912,205 1918,184 1895,205 1858,290 1815,420 1830,460 1919,383'),
(1,'2029,508 2105,385 2242,170 2200,377 2175,490 2179,578'),(1,'1996,419 2249,377'),(1,'2114,390 2160,470 2170,490'),
(1,'2310,305 2335,290 2370,200 2373,181 2350,200 2308,290 2265,420 2275,473 2345,420 2360,410 2400,360 2427,362 2423,385 2430,415 2500,402'),(1,'2362,415 2395,402 2423,385'),
(1,'2521,358 2495,424'),(1,'2506,402 2560,363 2568,405'),(1,'2570,403 2610,378 2625,410 2690,398'),(1,'2712,357 2693,395 2700,423 2780,400'),(1,'2724,310 2727,316'),(1,'2791,361 2770,421'),(1,'2776,404 2835,365 2860,415 2930,380')]
out=[]
for ln,s in W:
  P=[tuple(map(float,q.split(','))) for q in s.split()];Q=[]
  if len(P)==2 and abs(P[0][0]-P[1][0])<4: out.append((ln,np.array(P)));continue
  for x,y in P:
    k=np.argmin((xs-x)**2+(ys-y)**2);Q.append((ys[k],xs[k]))
  path=[]
  for p,q in zip(Q,Q[1:]):
    r,_=route_through_array(cost,p,q,fully_connected=True,geometric=True);path+=r[(1 if path else 0):]
  p=np.array(path,float)[:,::-1]
  # smooth between sharp turns only: keep path ends and the pen's turning tips
  tips=[0]+[i for i in range(12,len(p)-12) if np.dot(p[i]-p[i-12],p[i+12]-p[i])/(np.linalg.norm(p[i]-p[i-12])*np.linalg.norm(p[i+12]-p[i])+1e-9)<-.2]+[len(p)-1]
  g=[0]
  for t in tips[1:]:
    if t-g[-1]>24 or t==len(p)-1: g.append(t)
  q=p.copy();parts=[]
  for i,j in zip(g,g[1:]):
    seg=p[i:j+1];n=len(seg);sg=min(9,n/6)
    e=np.r_[2*seg[0]-seg[1:min(n,40)][::-1],seg,2*seg[-1]-seg[-min(n,40):-1][::-1]];k=min(n,40)-1
    f=nd.gaussian_filter1d(e,sg,axis=0)[k:k+n];f[0]=seg[0];f[-1]=seg[-1]
    d=np.r_[0,np.cumsum(np.hypot(*np.diff(f,axis=0).T))];c=max(1,round(d[-1]/17));u=np.linspace(0,d[-1],c+1);parts.append(np.c_[np.interp(u,d,f[:,0]),np.interp(u,d,f[:,1])][(0 if not parts else 1):])
  out.append((ln,np.vstack(parts)))
A='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
enc=[];n=0
for ln,p in out:
  p=np.round(p).astype(int);x,y=p[0]-[1500 if ln else 260,150];s=str(ln)+A[x>>6]+A[x&63]+A[y>>6]+A[y&63]
  for d in np.diff(p,axis=0): assert abs(d).max()<32,d; s+=A[d[0]+32]+A[d[1]+32]
  enc.append(s);n+=len(p)
D=' '.join(enc);print('points',n,'bytes',len(D))
w=open(sys.argv[2]).read();line="const SIGN='"+D+"';"
w=re.sub(r"^const SIGN=.*$",line,w,flags=re.M) if 'const SIGN=' in w else w.replace("const N = 1400","const SIGN='"+D+"';\nconst N = 1400",1);open(sys.argv[2],'w').write(w)
if len(sys.argv)>3:
  I=Image.new('RGB',(1500,1000),'white');d=ImageDraw.Draw(I)
  for i,(ln,p) in enumerate(out):
    q=[tuple(t) for t in (p-[1500 if ln else 260,150])+[20,20+ln*470]];d.line(q,fill=[(180,0,0),(0,90,180),(0,130,60),(150,90,0)][i%4],width=9,joint='curve')
  I.save(sys.argv[3])
