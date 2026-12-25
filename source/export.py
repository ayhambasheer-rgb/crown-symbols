"""Export every icon: 3 weights x 4 sizes x outline and solid."""
import os,sys,json,shutil,time
import icons as g
from icons import make,PX,wu,d
from multiprocessing import Pool
OUT=sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','icons')
NM={'sport':'sport_car','hatch':'hatchback','iced':'iced_drink','crown':'full_crown','wheel':'wheels','key':'key_drop','beans':'coffee_beans','image':'photo','users':'family','mail':'email','stock':'stock_box','protect':'protection','plate':'number_plate','grid':'grid_view','list':'list_view','lounge':'waiting_lounge'}
nm=lambda n:NM.get(n,n)
vb=lambda p:d(p.transform(40,0,0,40,0,-960))
GROUPS=[('Vehicles','sport suv hatch pickup van plate garage car_ready'),
('Wash','rinse foam wash_bay water spray sponge bucket vacuum dry wheel interior shine protect air_freshener express crown'),
('Cafe','coffee espresso tea takeaway iced juice water_bottle milk beans cake donut cookie ice_cream sandwich food served hot cold plant_based'),
('Booking and payment','book reschedule cancel_booking hours history subscription bag pay wallet cash receipt refund offers coupon discount membership star qr_code scan'),
('Places','location map directions branch parking ev_charging lounge wifi prayer_room restroom key'),
('Messages and feedback','alerts alerts_off help call mail send share camera image document language happy unhappy favourite'),
('Account','home account users settings lock show hide edit delete log_out'),
('Status and conditions','info success warning error pending offline sunny rain night'),
('Controls','search menu close add remove done next back chevron_right chevron_left expand collapse more filter sort grid list refresh open_link download upload copy play pause'),
('Staff','checklist reports stock staff_id print')]
MIRROR=set('sport suv hatch pickup van rinse foam wash_bay car_ready next back chevron_right chevron_left send log_out refund reschedule list menu'.split())
def job(a):
    z,t=a;g.GAP=1.3 if z==20 else 1.0;w=wu(z,t);S={x[1]:x for x in make(w)};bad=[]
    hd=f'<svg xmlns="http://www.w3.org/2000/svg" height="{z}" viewBox="0 -960 960 960" width="{z}">'
    for n,x in S.items():
        o,s=x[4],x[5]
        for p in(o,s):
            b=p.bounds
            if min(b[:2])<1.96 or max(b[2:])>22.04:bad.append((n,'outside',b))
        P=lambda p,c:f'<path d="{vb(p)}" fill="{c}"/>' if len(list(p.contours)) else ''
        for st,sf,body in(('outline','',P(o,'currentColor')),('solid','fill1',P(s,'currentColor'))):
            D=f'{OUT}/{st}/{t}/{z}px';os.makedirs(D,exist_ok=True)
            open(f'{D}/{nm(n)}_wght{t}{sf}_{z}px.svg','w').write(hd+body+'</svg>\n')
    return z,t,bad
if __name__=='__main__':
    T=time.time();shutil.rmtree(OUT,ignore_errors=True)
    with Pool(4) as p:R=p.map(job,[(z,t) for z in PX for t in(200,300,400)],chunksize=1)
    S={x[1]:x for x in make(1.5)}
    json.dump([dict(name=nm(n),en=S[n][2],ar=S[n][3],group=gr,mirror_in_arabic=n in MIRROR) for gr,l in GROUPS for n in l.split()],open(OUT+'/../icons.json','w'),ensure_ascii=False,indent=1)
    print('outside:',[(z,t,b) for z,t,b in R if b])
    print(sum(len(f) for _,_,f in os.walk(OUT)),'files',round(time.time()-T),'s')
