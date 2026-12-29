"""earth.webp from NASA Blue Marble (public domain, as shipped in npm three-globe). Usage: python3 -I earth_bake.py <three-globe img dir> <out.webp> [w] [q]"""
import sys,os,numpy as np
from PIL import Image
from scipy import ndimage as nd
Image.MAX_IMAGE_PIXELS=None
D,O=sys.argv[1:3];W=int(sys.argv[3]) if len(sys.argv)>3 else 2048;Q=int(sys.argv[4]) if len(sys.argv)>4 else 60;H=W//2
L=lambda n,m:np.asarray(Image.open(D+'/'+n).convert(m).resize((W,H),Image.LANCZOS)).astype(float)/255
im=L('earth-blue-marble.jpg','RGB');wat=L('earth-water.png','L');top=L('earth-topology.png','L')
if wat[int(H*.5),int(W*.02)]<.5: wat=1-wat   # mid Pacific is water
wat=nd.gaussian_filter(wat,.6);lum=im@[.3,.59,.11]
# land: lift and warm, a touch greener; relief from the height map
gy,gx=np.gradient(nd.gaussian_filter(top,.8));rel=np.clip(1+(-gx*1.0-gy*1.2)*4.0,.75,1.3)
g=im**.74; sat=1.22; m=(g@[.3,.59,.11])[...,None]; land=np.clip(m+(g-m)*sat,0,1)*np.array([1.03,1.04,.90]); land=np.clip(land*rel[...,None],0,1)
# sea: bathymetry kept as light and dark, coloured from bottle teal to clear sky blue
s=np.clip((lum-.02)/.22,0,1)**.8; s=nd.gaussian_filter(s,.5)
a,b,c=[np.array(x)/255. for x in ([16,70,96],[38,116,142],[126,190,202])]
sea=np.where(s[...,None]<.5,a+(b-a)*s[...,None]*2,b+(c-b)*(s[...,None]*2-1))
ice=np.clip((im.min(2)-.55)/.2,0,1)[...,None]; sea=sea*(1-ice)+np.clip(im*1.02,0,1)*ice
o=land*(1-wat[...,None])+sea*wat[...,None]
Image.fromarray((np.clip(o,0,1)*255+.5).astype('uint8')).save(O,quality=Q,method=6,alpha_quality=0);print(O,W,H,os.path.getsize(O))
