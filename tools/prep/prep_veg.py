import json,math,base64,gzip,numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage
D=json.load(open('data.json'));HG=D['HG']
nx,ny,C=HG['w'],HG['h'],HG['c']
h=np.frombuffer(base64.b64decode(HG['b']),np.uint8).reshape(ny,nx).astype(float)*HG['st']+HG['mn']
gy,gx=np.gradient(ndimage.gaussian_filter(h,0.8),C);slope=np.hypot(gx,gy)
valid=np.unpackbits(np.frombuffer(base64.b64decode(HG['v']),np.uint8))[:nx*ny].reshape(ny,nx).astype(bool)
valid=ndimage.binary_erosion(valid,iterations=3)
_r=np.random.default_rng(3);_n=ndimage.gaussian_filter(_r.standard_normal((ny,nx)),5);_n=(_n-_n.mean())/_n.std()
fake=np.clip(0.085+0.06*_n,0,0.3)
wv=ndimage.gaussian_filter(valid.astype(float),4)
slope=slope*wv+fake*(1-wv)
h=np.where(valid,h,420)
LON0,LAT1=8.642,40.814;KX=math.cos(math.radians(40.65))*111320;KY=110540
SS=3
def P(lo,la):return ((lo-LON0)*KX/C*SS,(LAT1-la)*KY/C*SS)
layers={k:Image.new('L',(nx*SS,ny*SS),0) for k in ['forest','scrub','field','pasture','urban','water','stream','bld']}
dr={k:ImageDraw.Draw(v) for k,v in layers.items()}
AM={('natural','wood'):'forest',('landuse','forest'):'forest',('natural','scrub'):'scrub',('natural','heath'):'scrub',
 ('landuse','farmland'):'field',('landuse','orchard'):'field',('landuse','vineyard'):'field',('landuse','farmyard'):'pasture',('landuse','greenhouse_horticulture'):'field',
 ('landuse','meadow'):'pasture',('natural','grassland'):'pasture',('landuse','grass'):'pasture',
 ('landuse','residential'):'urban',('landuse','industrial'):'urban',('landuse','commercial'):'urban',('landuse','retail'):'urban',('landuse','cemetery'):'urban',('landuse','quarry'):'urban',('landuse','military'):'urban',
 ('natural','water'):'water',('landuse','reservoir'):'water',('landuse','basin'):'water'}
g=json.load(open('/mnt/user-data/uploads/Ozieri.geojson'))
def rings(geom):
    if geom['type']=='Polygon':return [geom['coordinates'][0]]
    if geom['type']=='MultiPolygon':return [p[0] for p in geom['coordinates']]
    return []
for f in g['features']:
    p=f['properties'];geom=f['geometry']
    if 'building' in p and geom['type']!='LineString':
        for r in rings(geom):
            pts=[P(*c[:2]) for c in r];dr['bld'].polygon(pts,fill=255)
        continue
    if 'waterway' in p and geom['type']=='LineString':
        pts=[P(*c[:2]) for c in geom['coordinates']];dr['stream'].line(pts,fill=255,width=2 if p['waterway']=='river' else 1);continue
    for (k,v),cl in AM.items():
        if p.get(k)==v:
            for r in rings(geom):
                pts=[P(*c[:2]) for c in r]
                if len(pts)>2:dr[cl].polygon(pts,fill=255)
            break
def cov(k):
    a=np.asarray(layers[k],np.float32)/255;return a.reshape(ny,SS,nx,SS).mean(axis=(1,3))
cv={k:cov(k) for k in layers}
rng=np.random.default_rng(7)
def noise(sig,amp):
    n=ndimage.gaussian_filter(rng.standard_normal((ny,nx)),sig);return n/np.abs(n).max()*amp
bd=ndimage.gaussian_filter(cv['bld'],1.2)
urban=np.maximum(cv['urban']>0.4, bd>0.05)
urban=ndimage.binary_closing(urban,iterations=1)
lab,n=ndimage.label(urban);sz=ndimage.sum(urban,lab,range(1,n+1));keep=np.isin(lab,np.where(sz>=6)[0]+1)
farm=urban&~keep;urban=keep
dU=ndimage.distance_transform_edt(~urban)
dS=ndimage.distance_transform_edt(cv['stream']<0.05)
ps=np.clip((slope-0.055)/0.11,0,1)
elev=np.clip((h-300)/350,0,1)*0.22
p=0.78*ps+elev+noise(9,0.32)+noise(2.5,0.16)+np.clip(1-dS/2.6,0,1)*0.42-0.12
p=np.maximum(p,cv['forest']*0.95+ (cv['forest']>0.5)*0.15)
p=p*(1-0.85*np.clip(cv['field']+cv['pasture'],0,1))
p=np.where(cv['scrub']>0.4,np.minimum(p,0.45),p)
bmask=cv['bld']>0.03
dB=ndimage.distance_transform_edt(~bmask)
dense=ndimage.gaussian_filter(cv['bld'],0.8)>0.2
bl=ndimage.gaussian_filter(cv['bld'],0.6)
p=p*(1-np.clip(bl*3.2,0,1))
p=np.where(cv['water']>0.5,0,p)
cls=np.zeros((ny,nx),np.uint8)  # 0 erba/pascolo,1 campo,2 macchia,3 urbano,4 acqua,5 giardini,6 bosco(base)
flat=slope<0.07
nf=noise(4,1)
cls[(flat)&(nf>-0.15)]=1
cls[(~flat)&(nf>0.45)]=1
cls[cv['field']>0.4]=1;cls[cv['pasture']>0.4]=0
mac=((p>0.3)&(p<0.5))|(cv['scrub']>0.4)
cls[mac]=2
cls[p>=0.5]=6
cls[(dU>0)&(dU<=2.5)&(p<0.5)]=5
cls[urban&(p<0.5)&~dense]=5
cls[ndimage.binary_dilation(farm,iterations=1)&(p<0.5)]=5
cls[urban&dense]=3
cls[cv['water']>0.5]=4
F=np.clip(p*255,0,255).astype(np.uint8)
names=['erba','campo','macchia','urbano','acqua','giardini','bosco']
tot=cls.size
print({names[i]:round(float((cls==i).sum())/tot*100,1) for i in range(7)})
raw=(((F>>4)<<4)|cls).astype(np.uint8).tobytes()
gz=gzip.compress(raw,9);print('raw',len(raw),'gz',len(gz))
json.dump({'w':nx,'h':ny,'b':base64.b64encode(raw).decode()},open('veg/veg.json','w'))
cols=np.array([[150,168,90],[196,176,98],[104,118,58],[176,170,156],[63,127,166],[118,150,72],[38,74,34]],np.uint8)
img=cols[cls];Image.fromarray(img).save('veg/preview.png')
Image.fromarray(img).crop((620,320,1040,620)).resize((840,600),Image.NEAREST).save('veg/preview_oz.png')
