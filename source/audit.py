"""Audit of the finished files, all weights, sizes and styles."""
import re,json,math,numpy as np,pathops,sys
import xml.dom.minidom as M
from scipy import ndimage as nd
from fontTools.svgLib.path import parse_path
from multiprocessing import Pool
from PIL import Image,ImageDraw
PX=12                                   # raster pixels per grid unit
def flat(p,n=14):
    out=[]
    for c in p.contours:
        pts=[];cur=None
        for v,a in c.segments:
            if v=='moveTo':cur=a[0];pts.append(cur)
            elif v=='lineTo':cur=a[0];pts.append(cur)
            elif v=='curveTo':
                c1,c2,e=a
                for k in range(1,n+1):
                    s=k/n;m=1-s;pts.append(tuple(m**3*cur[j]+3*m*m*s*c1[j]+3*m*s*s*c2[j]+s**3*e[j] for j in(0,1)))
                cur=e
            elif v=='qCurveTo':
                A=list(a)
                for i in range(len(A)-1):
                    c1=A[i];e=A[i+1] if i==len(A)-2 else ((A[i][0]+A[i+1][0])/2,(A[i][1]+A[i+1][1])/2)
                    for k in range(1,n+1):
                        s=k/n;pts.append(((1-s)**2*cur[0]+2*s*(1-s)*c1[0]+s*s*e[0],(1-s)**2*cur[1]+2*s*(1-s)*c1[1]+s*s*e[1]))
                    cur=e
        if len(pts)>2:out.append(pts)
    return out
def raster(fl):
    im=np.zeros((24*PX,24*PX),bool)
    for pts in fl:                       # even-odd
        i=Image.new('1',(24*PX,24*PX));ImageDraw.Draw(i).polygon([(x*PX,y*PX) for x,y in pts],fill=1);im^=np.array(i)
    return im
import os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','');IX=json.load(open(R+'icons.json'))
WT={20:{200:.667,300:1.083,400:1.5},24:{200:1.,300:1.5,400:2.},40:{200:1.41,300:2.094,400:2.778},48:{200:1.538,300:2.269,400:3.}}
SF={'outline':'','solid':'fill1'}
def rd_(st,t,z,n):
    s=open(f'{R}icons/{st}/{t}/{z}px/{n}_wght{t}{SF[st]}_{z}px.svg').read();M.parseString(s);r=[]
    for q,c in re.findall(r'<path d="([^"]+)" fill="([^"]+)"',s):
        p=pathops.Path();parse_path(q,p.getPen());r.append((p.transform(.025,0,0,.025,0,24),c))
    return r
def ras(p):return raster(flat(p,8))
def blob(m):
    l,c=nd.label(m);return float(max([x for x in nd.sum(m,l,range(1,c+1))]+[0]))/PX**2
def far(a,b,r):return blob(a&(nd.distance_transform_edt(~b)>r*PX))
def job(n):
    out=[];ref={}
    for z in WT:
        for t in(200,300,400):
            u=24/z;im={}
            for st in('outline','solid'):
                (p,c),=rd_(st,t,z,n);b=p.bounds;im[st]=I=ras(p)
                if min(b[:2])<1.96 or max(b[2:])>22.04:out.append((n,st,z,t,'outside'))
                pad=np.pad(I,30);g=.9*u;di=nd.distance_transform_edt(~pad)<=g/2*PX;v=blob((nd.distance_transform_edt(di)>g/2*PX)&~pad)/u/u
                if v>.6:out.append((n,st,z,t,'gap',round(v,2)))
            dt=nd.distance_transform_edt(im['outline']);m=(dt==nd.maximum_filter(dt,5))&(dt>PX*.15);ln=float(np.median(2*dt[m]))/PX/u
            if abs(ln-WT[z][t])>.22*max(1,z/24):out.append((n,'line',z,t,round(ln,2)))
            for st in im:
                if (st,t) not in ref:ref[st,t]=im[st]
                else:
                    a=ref[st,t];v=max(far(a,im[st],.6),far(im[st],a,.6))
                    if v>.12:out.append((n,st,z,t,'differs between sizes',round(v,2)))
    return out
if __name__=='__main__':
    with Pool(4) as P:O=[x for r in P.imap_unordered(job,[i['name'] for i in IX],chunksize=3) for x in r]
    from collections import defaultdict
    D=defaultdict(list)
    for o in O:
        k=[x for x in o if isinstance(x,str)];D[' | '.join(k)].append(tuple(x for x in o if not isinstance(x,str)))
    for k,v in sorted(D.items()):print(k,len(v),v[:5])
