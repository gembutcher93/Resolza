import json,math,collections,base64,numpy as np
from PIL import Image
from scipy import ndimage
d=json.load(open('/mnt/user-data/uploads/Ozieri.geojson'))
LON0,LON1,LAT0,LAT1=8.642,9.290,40.492,40.814
KX=math.cos(math.radians(40.65))*111320; KY=110540
def P(lon,lat): return ((lon-LON0)*KX,(LAT1-lat)*KY)
W=(LON1-LON0)*KX; H=(LAT1-LAT0)*KY; print('area km',W/1000,H/1000)
def rdp(pts,eps):
    if len(pts)<3: return pts
    a,b=pts[0],pts[-1];dx,dy=b[0]-a[0],b[1]-a[1];L=math.hypot(dx,dy)
    mi,md=0,0
    for i in range(1,len(pts)-1):
        p=pts[i];dd=abs((p[0]-a[0])*dy-(p[1]-a[1])*dx)/L if L>1e-9 else math.hypot(p[0]-a[0],p[1]-a[1])
        if dd>md:mi,md=i,dd
    if md>eps: return rdp(pts[:mi+1],eps)[:-1]+rdp(pts[mi:],eps)
    return [a,b]
def inside(pts,m=0): return any(-m<=x<=W+m and -m<=y<=H+m for x,y in pts)
def q(pts):
    out=[];px=py=0
    for x,y in pts:
        X=round(x*2);Y=round(y*2);out+=[X-px,Y-py];px,py=X,Y
    return out
def outer(g):
    if g['type']=='Polygon': return g['coordinates'][0]
    if g['type']=='MultiPolygon': return g['coordinates'][0][0]
    return g['coordinates']
RW={'motorway':11,'trunk':10,'primary':9,'primary_link':6,'secondary':8,'secondary_link':6,'tertiary':7,'tertiary_link':6,'unclassified':6,
    'residential':6,'living_street':5,'service':4,'track':3.5,'pedestrian':6,'footway':2,'path':1.6,'cycleway':2,'steps':2}
CLS=list(RW.keys())
DRIVE={'motorway','trunk','primary','primary_link','secondary','secondary_link','tertiary','tertiary_link','unclassified','residential','living_street'}
AREAS={('natural','water'):0,('landuse','reservoir'):0,('landuse','basin'):0,('leisure','park'):1,('landuse','grass'):1,('landuse','village_green'):1,('leisure','garden'):1,('landuse','flowerbed'):1,('leisure','playground'):1,('landuse','recreation_ground'):1,
 ('natural','wood'):2,('landuse','forest'):2,('landuse','orchard'):3,('landuse','vineyard'):3,('landuse','farmland'):3,('landuse','farmyard'):3,('landuse','greenhouse_horticulture'):3,
 ('landuse','industrial'):4,('landuse','commercial'):4,('landuse','retail'):4,('landuse','quarry'):4,('landuse','military'):4,('leisure','pitch'):5,('leisure','stadium'):5,('leisure','sports_centre'):5,('leisure','horse_riding'):5,('leisure','track'):5,
 ('amenity','parking'):6,('landuse','cemetery'):7,('leisure','swimming_pool'):8,('landuse','residential'):9,
 ('natural','scrub'):10,('natural','heath'):10,('natural','bare_rock'):11,('natural','grassland'):12,('landuse','meadow'):12,('natural','wetland'):12}
B=[];R=[];A=[];WW=[];RL=[];TR=[];names=[];nameIdx={};bcent=[]
for f in d['features']:
    p=f['properties'];g=f['geometry']
    if g['type']=='Point':
        if p.get('natural')=='tree':
            x,y=P(*g['coordinates'][:2])
            if 0<x<W and 0<y<H: TR+= [round(x*2),round(y*2)]
        continue
    pts=[P(*c[:2]) for c in outer(g)]
    if not inside(pts,100): continue
    if 'building' in p and g['type']!='LineString':
        s=rdp(pts,0.4)
        if len(s)<4: continue
        kind=1 if (p.get('amenity')=='place_of_worship' or p.get('building') in ('church','chapel','cathedral')) else (2 if p.get('amenity') else 0)
        B.append([kind]+q(s[:-1]));bcent.append((sum(x for x,_ in s)/len(s),sum(y for _,y in s)/len(s)));continue
    if 'highway' in p and g['type']=='LineString' and p['highway'] in RW:
        nm=p.get('name','')
        if nm and nm not in nameIdx: nameIdx[nm]=len(names);names.append(nm)
        R.append({'c':p['highway'],'o':1 if p.get('oneway') in ('yes','1') else 0,'n':nameIdx.get(nm,-1),'pts':pts,'raw':[tuple(c[:2]) for c in g['coordinates']]});continue
    if 'railway' in p and g['type']=='LineString' and p['railway'] in ('rail','disused','abandoned'):
        RL.append([0 if p['railway']=='rail' else 1]+q(rdp(pts,1)));continue
    if 'waterway' in p and g['type']=='LineString':
        WW.append([1 if p['waterway']=='river' else 0]+q(rdp(pts,1)));continue
    if p.get('natural')=='tree_row' and g['type']=='LineString':
        WW.append([2]+q(rdp(pts,1)));continue
    if g['type']!='LineString':
        for (k,v),t in AREAS.items():
            if p.get(k)==v:
                s=rdp(pts,0.8 if t not in (2,10,12,3) else 2.0)
                if len(s)>=4: A.append([t]+q(s[:-1]))
                break
cell=collections.defaultdict(int)
for x,y in bcent: cell[(int(x//40),int(y//40))]+=1
def urban(pts):
    ss=pts[::max(1,len(pts)//6)];c=0
    for x,y in ss:
        cx,cy=int(x//40),int(y//40)
        if sum(cell.get((cx+i,cy+j),0) for i in (-1,0,1) for j in (-1,0,1))>=4:c+=1
    return c>=max(1,len(ss)//2)
cnt=collections.Counter()
for r in R:
    for c in r['raw']: cnt[c]+=1
nodes={};NL=[];E=[]
def nid(c):
    if c not in nodes: nodes[c]=len(NL);NL.append(P(*c))
    return nodes[c]
RR=[]
for r in R:
    u=1 if urban(r['pts']) else 0
    RR.append([CLS.index(r['c']),r['o'],r['n'],u]+q(rdp(r['pts'],0.5)))
    if r['c'] in DRIVE or r['c'] in ('pedestrian','footway','service'):
        raw=r['raw'];start=0
        for i in range(1,len(raw)):
            if i==len(raw)-1 or cnt[raw[i]]>1:
                seg=[P(*c) for c in raw[start:i+1]];a,b=nid(raw[start]),nid(raw[i])
                if a!=b:
                    drive=1 if r['c'] in DRIVE else 0
                    ped=1 if (u and r['c'] in DRIVE|{'pedestrian','footway'}) else 0
                    if drive or ped: E.append([a,b,CLS.index(r['c']),r['o'],drive,ped]+q(rdp(seg,0.5)))
                start=i
used=sorted({e[0] for e in E}|{e[1] for e in E});rem={o:i for i,o in enumerate(used)}
NN=[];[NN.extend([round(NL[o][0]*2),round(NL[o][1]*2)]) for o in used]
for e in E: e[0]=rem[e[0]];e[1]=rem[e[1]]
LBL=[]
for f in d['features']:
    p=f['properties'];g=f['geometry']
    if 'name' not in p or g['type']=='LineString': continue
    ok=(p.get('amenity') in ('place_of_worship','townhall','hospital','school','police','theatre','post_office','monastery') or p.get('railway')=='station'
        or p.get('leisure') in ('stadium','sports_centre','park') or p.get('landuse')=='cemetery' or (p.get('natural')=='water' and 'Lago' in p['name']))
    if not ok: continue
    pts=[P(*c[:2]) for c in (outer(g) if g['type']!='Point' else [g['coordinates']])]
    x=sum(a for a,_ in pts)/len(pts);y=sum(b for _,b in pts)/len(pts)
    if 0<x<W and 0<y<H: LBL.append([p['name'],round(x*2),round(y*2)])
x,y=P(9.00315,40.58430);LBL.append(['Studio Podere 173',round(x*2),round(y*2)])
TOWNS=[('OZIERI',9.0010,40.5880,1400),('SAN NICOLA',8.9905,40.6100,650),('CHILIVANI',8.9310,40.6125,800),('TULA',8.9826,40.7322,900),
 ('NUGHEDU S.N.',9.0524,40.5578,700),('PLOAGHE',8.7488,40.6703,1100),('ARDARA',8.8105,40.6214,700),('ERULA',8.9443,40.7915,600),('MORES',8.8325,40.5480,900),('OSCHIRI',9.1018,40.7190,1000)]
DIST=[[t,round(P(lo,la)[0]*2),round(P(lo,la)[1]*2),r] for t,lo,la,r in TOWNS if 0<P(lo,la)[0]<W and 0<P(lo,la)[1]<H]
# rilievi: griglia 50 m, dati dalla vecchia immagine dove c'e', altrove riempiti
s,tx,ty=3385802.84907757,-1776577.82020279,-1273909.69455131
g=np.array(Image.open('/mnt/user-data/uploads/1000275843.png').convert('L')).astype(float);g=ndimage.gaussian_filter(g,1.2);Hm=100+g/255*800
C=50;nx=int(W//C)+2;ny=int(H//C)+2
X,Y=np.meshgrid(np.arange(nx)*C,np.arange(ny)*C);lon=LON0+X/KX;lat=LAT1-Y/KY
mx=(lon+180)/360;my=(1-np.log(np.tan(np.radians(lat))+1/np.cos(np.radians(lat)))/np.pi)/2
px=mx*s+tx;py=my*s+ty;valid=(px>=1)&(px<g.shape[1]-2)&(py>=1)&(py<g.shape[0]-2)
h=ndimage.map_coordinates(Hm,[py,px],order=1,mode='nearest')
idx=ndimage.distance_transform_edt(~valid,return_distances=False,return_indices=True)
hf=h[idx[0],idx[1]];bl=ndimage.gaussian_filter(hf,25);dist=ndimage.distance_transform_edt(~valid)
wgt=np.clip(dist/20,0,1);h=np.where(valid,h,hf*(1-wgt)+bl*wgt)
mn=float(np.floor(h.min()));st=(h.max()-mn)/255;qh=np.clip(np.round((h-mn)/st),0,255).astype(np.uint8)
VM=np.packbits(valid.astype(np.uint8).ravel())
out={'W':round(W),'H':round(H),'cls':CLS,'rw':[RW[c] for c in CLS],'B':B,'R':RR,'A':A,'WW':WW,'RL':RL,'N':NN,'E':E,'names':names,'L':LBL,'D':DIST,'T':TR,
     'spawn':[round(v*2) for v in P(8.99975,40.58650)],'HG':{'w':nx,'h':ny,'c':C,'mn':mn,'st':st,'b':base64.b64encode(qh.tobytes()).decode(),'v':base64.b64encode(VM.tobytes()).decode()}}
sj=json.dumps(out,separators=(',',':'),ensure_ascii=False);open('data3.json','w').write(sj)
print('B',len(B),'R',len(RR),'A',len(A),'E',len(E),'nodes',len(used),'trees',len(TR)//2,'labels',len(LBL),'MB',len(sj)/1e6,'grid',nx,ny,'valid',valid.mean())
