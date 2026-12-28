"""Bakes the data line of src/world.js: portrait tiles (mask+colour, depth), land bits.
Run: python3 tools/world_bake.py   (writes tools/world_data.json, then patches 'const DATA=' in src/world.js if present)"""
import json, os, re, subprocess, numpy as np
from PIL import Image
from scipy import ndimage as nd
H=os.path.dirname(os.path.abspath(__file__)); R=os.path.dirname(H)
A='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
# ---------- portrait
GW,GH=42,53
im=np.asarray(Image.open(R+'/public/face.webp').convert('RGB')).astype(float); hh,ww,_=im.shape
bg=np.array([47,125,91.]); dist=np.linalg.norm(im-bg,axis=2)
back=dist<26; lab,n=nd.label(back); edge=set(np.unique(np.r_[lab[0],lab[:,0],lab[:,-1]]))-{0}
back=np.isin(lab,list(edge)); person=~back
t=ww//GW if ww%GW==0 else ww/GW
cols=[];cells=[]
for j in range(GH):
  for i in range(GW):
    y0,y1,x0,x1=int(j*hh/GH),int((j+1)*hh/GH),int(i*ww/GW),int((i+1)*ww/GW)
    m=person[y0:y1,x0:x1]
    if m.mean()>=.03:
      # weight away from the green rim so edge blocks take his colour, not the backdrop
      px=im[y0:y1,x0:x1][m]; d=dist[y0:y1,x0:x1][m]; px=px[d>60] if (d>60).sum()>8 else np.array([[28,26,28.]]) if j<27 else px
      flag=(410<i*ww/GW<490) and (620<j*hh/GH<690)   # his flag pin really is green, leave it
      if not flag: px=px.copy(); px[:,1]=np.minimum(px[:,1],np.maximum(px[:,0],px[:,2])*1.02)
      cells.append(j*GW+i); cols.append(px.mean(0))
cells=np.array(cells);cols=np.array(cols)
from scipy.cluster.vq import kmeans2
np.random.seed(3); pal,idx=kmeans2(cols,62,minit='++',seed=3,iter=60)
yy,xx=[(v+.5) for v in np.mgrid[0:GH,0:GW]]; X=xx*ww/GW; Y=yy*hh/GH
ell=lambda cx,cy,rx,ry:np.sqrt(np.clip(1-((X-cx)/rx)**2-((Y-cy)/ry)**2,0,1))
g=lambda cx,cy,sx,sy,a:a*np.exp(-((X-cx)/sx)**2-((Y-cy)/sy)**2)
body=.10+.26*np.sqrt(np.clip(1-((X-400)/400)**2,0,1))*np.clip((Y-430)/230,0,1)
body+=g(330,760,60,220,-.05)+g(470,640,90,150,.03)
head=.16+.40*ell(352,325,180,262)**.9
head+=g(332,330,34,48,.10)+g(330,500,95,60,.07)+g(335,265,120,30,.03)+g(330,418,50,25,.03)+g(280,293,30,18,-.03)+g(392,293,30,18,-.03)
depth=np.where((ell(352,325,180,262)>0),np.maximum(head,body),body)
depth=np.where((Y<215)&(X>455),.12,depth)            # hair knot sits behind
depth=np.where((X>488)&(Y>285)&(Y<440),.17,depth)    # ear and loose hair
depth=nd.gaussian_filter(depth,.55)
dmax=.76; q=np.clip(depth/dmax*63,0,63).round().astype(int)
tile=['_']*(GW*GH)
for c,k in zip(cells,idx): tile[c]=A[k]
dep=''.join(A[q.flat[c]] for c in cells)
# run-free, tiny enough
print('face tiles',len(cells))
# ---------- land bits
M=4500
js="""const t=require('%s/node_modules/topojson-client'),g=require('%s/node_modules/d3-geo'),w=require('%s/node_modules/world-atlas/land-110m.json');
const L=t.feature(w,w.objects.land),M=%d,o=[];for(let i=0;i<M;i++){const y=1-2*(i+.5)/M,a=i*2.399963229728653;
const lat=Math.asin(y)*57.29577951,lon=((a*57.29577951+180)%%360+360)%%360-180;o.push(lat>-60&&g.geoContains(L,[lon,lat])?1:0)}console.log(o.join(''))"""%(R,R,R,M)
try: bits=subprocess.run(['node','-e',js],capture_output=True,text=True,check=True).stdout.strip()
except subprocess.CalledProcessError as e: print(e.stderr); raise
bits+='0'*(-len(bits)%6); land=''.join(A[int(bits[i:i+6],2)] for i in range(0,len(bits),6)); print('land',bits.count('1'))
json.dump(dict(gw=GW,gh=GH,tile=''.join(tile),dep=dep,dmax=dmax,pal=''.join('%02x%02x%02x'%tuple(int(round(v)) for v in p) for p in pal),M=M,land=land),open(H+'/world_data.json','w'))
W=R+'/src/world.js'
if os.path.exists(W):
  s=open(W).read(); d=open(H+'/world_data.json').read()
  s2=re.sub(r'^const DATA=.*$',lambda m:'const DATA='+d+';',s,count=1,flags=re.M); open(W,'w').write(s2); print('patched',len(d))
