"""Crown Symbols: every icon is a function of stroke weight w (in 24-grid units).
Grid 24, live area 2..22. Outer edges sit on whole pixels; the stroke grows inward."""
from shapes import *
RAD=2;K=.5
def _st(p,w,cap,join):
    for e in(0,.013,-.017,.031):          # the solver can fail on exact coincidences: nudge by 0.0003 units
        q=p.transform(100,0,0,100,0,0);q.stroke(w*100+e,cap,join,8);q.convertConicsToQuads(TOL*100)
        try:q.simplify();return q.transform(.01,0,0,.01,0,0)
        except pathops.PathOpsError:pass
    raise RuntimeError('stroke failed')
def ln(q,w,rnd):
    p=Path();parse_path(q,p.getPen());return _st(p,w,pathops.LineCap.ROUND_CAP if rnd else pathops.LineCap.BUTT_CAP,RJ if rnd else MJ)
def ex(p,w,j):return _st(Path(p),w,pathops.LineCap.BUTT_CAP,j)
def rd(p,r):
    a=X(p,ex(p,2*r,MJ));return U(a,ex(a,2*r,RJ))
A=lambda a,b:pathops.op(a,b,PathOp.INTERSECTION)
inset=lambda p,v:X(p,ex(p,2*v,MJ))
R=lambda x0,y0,x1,y1,r=RAD:rd(B(x0,y0,x1,y1),r)
def dt(x0,x1,y,k=K):return f'M{x0} {y}Q{(x0+x1)/2} {y+2*k} {x1} {y}'
def box(x0,x1,y0,y1,r=RAD,b0=None,b1=None,k=K):return rd(raw(dt(x0,x1,y0,k)+f'L{x1 if b1 is None else b1} {y1}H{x0 if b0 is None else b0}Z'),r)
ov=lambda x,y,q:circ(x,y,q*.74,q*1.04)
Oring=lambda x,y,R_,w:X(circ(x,y,R_),circ(x,y,R_-1.18*w,R_-.85*w))     # the logo's O: sides 1.39 times the top, average = w
FINE=('sport','suv','hatch','pickup','van','rinse','foam','car_ready','wash_bay','qr_code','ev_charging','settings','language','donut','cash')
eff=lambda n,w:min(w,1.75) if n in FINE else w
GAP=1.0                                  # clear space between parts, in grid units; the 20 px size needs 1.3 to stay a full pixel
def make(w):
    h=w/2;line=lambda S:X(S,inset(S,w));ring=lambda x,y,r:X(circ(x,y,r),circ(x,y,r-w)) if r>w+.2 else circ(x,y,r)
    pl=lambda q,v=None:ln(q,v or w,True);bt=lambda q,v=None:ln(q,v or w,False)
    H=lambda x0,x1,y,v=None:(lambda v:pl(f'M{x0+v/2} {y+v/2}H{x1-v/2}',v))(v or w)      # top edge on y, ends on x0/x1
    V=lambda x,y0,y1,v=None:(lambda v:pl(f'M{x+v/2} {y0+v/2}V{y1-v/2}',v))(v or w)        # left edge on x
    M=lambda y0,y1,v=None:(lambda v:pl(f'M12 {y0+v/2}V{y1-v/2}',v))(v or w)               # centred on 12
    bar=lambda y,v=None:B(-2,y,26,y+(v or w))
    hv=max(0,w-1.5)                 # extra room for heavy lines: 0 at weight 300, .5 at 400
    cut=max(w,GAP);mk=max(w,1.4)
    TK=lambda x,y,a,b:f'M{x-a} {y-a}L{x} {y}L{x+b} {y-b}'          # tick, always 45 degrees
    I=[]
    def crumb(p):                            # drop leftovers too small to see
        o=Path();k=o.getPen()
        for c_ in p.contours:
            b_=c_.bounds
            if abs(c_.area)>.6 and min(b_[2]-b_[0],b_[3]-b_[1])>.45:c_.draw(k)
        return o
    def add(n,e,a,o,s):I.append((n,e,a,o,s))
    def auto(n,e,a,S,lines=(),cuts=(),extra=()):
        o=line(S)
        for q in lines:o=U(o,A(q,S))
        s=X(S,*cuts) if cuts else S
        for q in extra:o=U(o,q);s=U(s,q)
        add(n,e,a,o,s)
    # --- cars: side view, ground line at 20
    def car(S,belt,to,xs,r,extra=()):
        cy=20-r
        o=X(U(line(S),A(B(0,belt,to,belt+w),S)),*[circ(x,cy,r-w*.4) for x in xs])
        o=U(o,*[ring(x,cy,r) for x in xs],*extra)
        win=rd(A(inset(S,1.5),B(0,0,24,belt)),.6)
        return o,U(X(S,win,*[circ(x,cy,r+GAP) for x in xs]),*[circ(x,cy,r) for x in xs],*extra)
    x0=2+GAP+max(w,1)
    suv=car(rd(raw(dt(x0,14.6,4)+f'L16.700 10H19Q22 10 22 13V18H{x0}Z'),1.8),10,19,(x0+4.4,17.6),2.6,[V(2,9,14)])
    hat=car(rd(raw('M2 18V12L4 7H8.700C12.700 7 15 9 16.700 12C20.500 12.200 22 13.500 22 15.700V18Z'),1.2),12,17,(6.5,17.5),2.5)
    # sport: roof dips like the badge, tail flicks up like the crown's point, long low nose
    spt=car(rd(raw('M2 18V10.900Q3.400 12.400 5.300 12.400L7.300 8.500Q9.700 9.400 12.100 8.500L17.600 12.400Q22 12.800 22 16V18Z'),.9),12.4,18,(7,17),2.5)
    add('sport','Sport car','سيارة رياضية',*spt);add('suv','SUV','دفع رباعي',*suv);add('hatch','Hatchback','هاتشباك',*hat)
    dr=[V(6-h+.5,3,7),V(11-h+.5,2,6),V(16-h+.5,3,7)]
    add('rinse','Rinse','شطف',*[U(q,*dr) for q in spt])
    bb=[(5.8,6.100,2.1),(11.3,4.400,2.4),(16.8,6.100,2.1)];bw=min(w,1.2)
    add('foam','Foam','رغوة',U(spt[0],*[X(circ(*q),circ(q[0],q[1],q[2]-bw)) for q in bb]),U(spt[1],*[circ(*q) for q in bb]))
    ang=[i*2*math.pi/5 for i in range(5)]
    sk=[bt(f'M{12+2.4*math.sin(t):.3f} {12-2.4*math.cos(t):.3f}L{12+9.5*math.sin(t):.3f} {12-9.5*math.cos(t):.3f}',w*.85) for t in ang]
    def sec(k,a0,a1,hh):
        c=math.radians(k*72);q=[]
        for r_,dv in((a0,hh*.45),(a1,hh)):q.append([(12+r_*math.sin(c+s*math.radians(dv)),12-r_*math.cos(c+s*math.radians(dv))) for s in(-1,1)])
        (x1,y1),(x2,y2)=q[0];(x3,y3),(x4,y4)=q[1];return rd(raw(f'M{x1} {y1}L{x3} {y3}A{a1} {a1} 0 0 1 {x4} {y4}L{x2} {y2}Z'),.6)
    hub=2.9+(w-1)*.3
    def tap(q,v):                            # alloy spoke: pen width at the hub, wider at the rim
        f=lambda r_,s:(12+r_*math.sin(q)+s*math.cos(q),12-r_*math.cos(q)+s*math.sin(q));return rd(P(f(1,-v/2),f(7,-v*.93),f(7,v*.93),f(1,v/2)),.45)
    spk=lambda v:U(*[tap(q,v) for q in ang],circ(12,12,3))
    add('wheel','Wheels','جنوط',U(ring(12,12,10),X(spk(w),circ(12,12,3)),Oring(12,12,3,w)),U(X(circ(12,12,10),spk(max(w,1.5))),ov(12,12,1.6)))
    auto('interior','Interior','من الداخل',rd(P((5,7),(10,7),(12,13),(19,13),(19,18),(8,18)),1.6),extra=[H(5,9,3),H(8,19,20)])
    auto('express','Express','سريع',circ(12,14,8),lines=[M(9,15)],cuts=[M(9,15,mk)],extra=[H(10,14,2),bt('M12 2.500V6.500')])
    # shine: the crown's four-point star, drawn with the pen and rounded like every other tip
    spark=lambda x,y,s,k,r_:rd(raw(f'M{x} {y-s}C{x+k*.55} {y-k*1.300} {x+k*1.300} {y-k*.55} {x+s} {y}C{x+k*1.300} {y+k*.55} {x+k*.55} {y+k*1.300} {x} {y+s}C{x-k*.55} {y+k*1.300} {x-k*1.300} {y+k*.55} {x-s} {y}C{x-k*1.300} {y-k*.55} {x-k*.55} {y-k*1.300} {x} {y-s}Z'),r_)
    big=spark(10.300,13.700,10.600,2.700,.95);tw=lambda v:pl(f'M19.200 {2+v/2}V{7.400-v/2}M{16.500+v/2} 4.700H{21.900-v/2}',v)
    add('shine','Shine','لمعة',U(line(big),tw(w)),U(big,tw(max(w,1.500))))
    # crown: soft valleys, a jewel, and the logo's bar underneath
    crn=lambda x,y,s,r_:rd(raw('M{} {}L{} {}Q{} {} {} {}L{} {}L{} {}Q{} {} {} {}L{} {}L{} {}H{}Z'.format(*[(x if k%2==0 else y)+s*v for k,v in enumerate((-10.5,-5.6,-4.7,-1.7,-4.1,-1.400,-3.800,-2,0,-11.200,3.800,-2,4.1,-1.400,4.7,-1.7,10.5,-5.6,8.4,5.600))],x-s*8.4)),r_)
    cr=crn(12,11.700,1,1.500);jw=circ(12,12.800+.3*hv,1.250-.3*hv);cb=lambda v:H(4,20,22-v,v)
    add('crown','Full crown','تاج كامل',U(line(cr),jw,cb(w)),U(X(cr,circ(12,12.800,1.4)),cb(max(w,1.500))))
    N1=len(I)
    # --- cafe
    cup=rd(raw(dt(3,17,9)+'V16A5 5 0 0 1 12 21H8A5 5 0 0 1 3 16Z'),1)
    hd=X(ring(17.2,13.5,3.8),B(0,0,17-h,24));hs=X(X(circ(17.2,13.5,3.8),circ(17.2,13.5,3.8-max(w,1.4))),B(0,0,16.5,24))
    st=[V(7-h+.5,3,7),V(12-h+.5,3,7)]
    add('coffee','Coffee','قهوة',U(line(cup),hd,*st),U(cup,hs,*st))
    tb=lambda y:rd(P((7-1.5*(22-y)/17,y),(17+1.5*(22-y)/17,y),(17,22),(7,22)),RAD)
    cap=box(7,17,2,9+2*hv)
    add('takeaway','Takeaway','سفري',U(A(line(tb(1)),B(0,5.500+2*hv,24,24)),H(4,20,5+2*hv),A(line(cap),B(0,0,24,5.2+2*hv)),A(bar(13),tb(5))),U(X(tb(7+GAP),bar(13,cut)),A(cap,B(0,0,24,6)),R(4,5,20,7,.85)))
    straw='M12.5 7L13.800 {0}H17'.format(2+h)
    add('iced','Iced drink','مشروب بارد',U(A(line(tb(2)),B(0,7,24,24)),pl(f'M{4+h} {6+h-.1}Q12 {7+h} {20-h} {6+h-.1}'),pl(straw),A(bar(13),tb(6))),U(X(tb(8+GAP),bar(13,cut)),box(4,20,5.200,8,.7,k=.35),pl(straw)))
    auto('cake','Cake','كيك',rd(raw('M2 12L13.500 6.800C18.800 6.800 22 9.300 22 13V21H2Z'),1.6),lines=[bar(14)],cuts=[bar(14,cut)],extra=[circ(15,3.800,1.800)])
    auto('served','Served','يوصلك',rd(raw('M4 17C4 11 7.500 7 12 7S20 11 20 17Z'),1),extra=[H(2,22,19),H(10,14,3),bt('M12 3.500V7.500')])
    N2=len(I)
    # --- app
    hs_=rd(P((12,2.6),(21,10),(21,21),(3,21),(3,10)),RAD);do=R(9,14,15,30,1)
    add('home','Home','الرئيسية',U(X(line(hs_),inset(do,w)),A(line(do),hs_)),X(hs_,do))
    pin=rd(raw('M12 22.500C8.600 18.500 4 14.600 4 10A8 8 0 0 1 20 10C20 14.600 15.400 18.500 12 22.500Z'),1)
    add('location','Location','الموقع',U(line(pin),Oring(12,10,3.2,w)),X(pin,ov(12,10,3.2)))
    cal=box(3,21,4,22);tk=TK(10.800,17.900,2.600,5);cp=[V(7,2,4.2+w),V(17-w,2,4.2+w)]
    add('book','Book','حجز',U(line(cal),A(bar(9),cal),pl(tk),*cp),U(X(cal,bar(9,cut),pl(tk,mk)),*cp))
    bg=box(5,19,7,22,b0=4,b1=20);bow_=lambda v:f'M{8+v/2} 11V6A{4-v/2} {4-v/2} 0 0 1 {16-v/2} 6V11'
    add('bag','Bag','السلة',U(line(bg),pl(bow_(w))),U(X(bg,V(8,7,11,mk),V(16-mk,7,11,mk)),X(pl(bow_(mk)),B(0,7.6,24,24))))
    auto('pay','Pay','الدفع',box(2,22,4,20),lines=[bar(9),H(6,10,15)],cuts=[bar(9,max(w,1.6)),H(6,10,15,mk)])
    lb=12+2*hv;ld=box(2,22,7,lb,1.2);bx=R(4,9,20,22);bow='M12 7.500C11.400 4.900 10.200 3 8.100 3A2.700 2.700 0 0 0 5.400 5.700Q5.400 6.700 6 7.500|M12 7.500C12.600 4.900 13.800 3 15.900 3A2.700 2.700 0 0 1 18.600 5.700Q18.600 6.700 18 7.500'
    add('offers','Offers','العروض',U(line(ld),X(line(bx),X(ld,line(ld))),A(B(12-h,lb-h,12+h,24),bx),*[pl(q) for q in bow.split('|')]),U(X(U(ld,bx),B(12-cut/2,lb,12+cut/2,24),bar(lb,cut)),*[pl(q,mk) for q in bow.split('|')]))
    rc=rd(raw(dt(4,20,2)+'V22L17.330 20L14.670 22L12 20L9.330 22L6.670 20L4 22Z'),.8)
    auto('receipt','Receipt','الفاتورة',rc,lines=[H(8,16,7),H(8,13,12)],cuts=[H(8,16,7,mk),H(8,13,12,mk)])
    kt=lambda v:pl(f'M12 12H{22-v/2}V{17-v/2}M18 12V{16-v/2}',v)
    add('key','Key drop','تسليم المفتاح',U(X(U(circ(7,12,5),kt(w)),circ(7,12,5-1.18*w,5-.85*w))),U(X(U(circ(7,12,5),kt(1.6)),ov(7,12,2.3))))
    he=circ(12,7.5,4.5);to=rd(raw('M3 21C3 16.500 6.800 14 12 14S21 16.500 21 21Z'),1)
    add('account','Account','حسابي',U(line(he),line(to)),U(he,to))
    bel=raw('M6 18V9A6 6 0 0 1 18 9V18Z');add('alerts','Alerts','التنبيهات',U(A(line(bel),B(0,0,24,17)),H(4,20,16.5),H(10,14,20)),U(A(bel,B(0,0,24,17)),H(4,20,16.5,max(w,1.5)),H(10,14,20)))
    bb_=box(2,22,3,18);tail=P((7,16),(14.5,16),(7,22));bub=U(bb_,rd(tail,.4))
    auto('help','Help','مساعدة',bub,lines=[H(7,17,8),H(7,13,12)],cuts=[H(7,17,8,mk),H(7,13,12,mk)])
    hn=lambda v:pl('M12 6.500V12L15.500 14',v)
    auto('hours','Hours','ساعات العمل',circ(12,12,10),lines=[hn(w)],cuts=[hn(mk)])
    N3=len(I)
    # --- controls: strokes only, so fill does not change them
    def ctl(n,e,a,p):add(n,e,a,p,p)
    ctl('search','Search','بحث',U(ring(10,10,7),pl(f'M{14.95-h*.3} {14.95-h*.3}L{21-h} {21-h}')))
    ctl('menu','Menu','القائمة',U(H(3,21,6),H(3,21,11),H(3,15,16)))
    ctl('close','Close','إغلاق',pl(f'M{5+h} {5+h}L{19-h} {19-h}M{19-h} {5+h}L{5+h} {19-h}'))
    ctl('add','Add','إضافة',pl(f'M12 {4+h}V{20-h}M{4+h} 12H{20-h}'))
    ctl('done','Done','تم',pl(TK(9.700,16.800,5.500,10.500-h)))
    ctl('next','Next','التالي',pl(f'M{4+h} 12H{20-h}M{13.500-h} 5.500L{20-h} 12L{13.500-h} 18.500'))
    add('filter','Filter','تصفية',U(X(pl(f'M{3+h} 7H{21-h}M{3+h} 17H{21-h}'),circ(15,7,2.9),circ(9,17,2.9)),ring(15,7,3),ring(9,17,3)),U(X(pl(f'M{3+h} 7H{21-h}M{3+h} 17H{21-h}'),circ(15,7,3+GAP),circ(9,17,3+GAP)),circ(15,7,3),circ(9,17,3)))
    auto('call','Call','اتصال',rd(raw('M3 3H8.300L10.300 8.300L7.100 11.100C8.400 13.500 10.500 15.600 12.900 16.900L15.700 13.700L21 15.700V21C11 21 3 13 3 3Z'),.9))
    C_=I.pop();add(*C_[:3],U(C_[3],A(C_[4],P((7.100,11.1),(12.9,16.9),(11.4,21),(3,12.5)))),C_[4])      # the handle is one solid line at every weight
    # ================= extension =================
    TR=lambda p,dx,dy,s=1,cx=12,cy=12:p.transform(s,0,0,s,cx-s*cx+dx,cy-s*cy+dy)
    lr=(lambda x,y,R_:Oring(x,y,R_,w))              # round hole = the O from the logo
    fine=w*.85
    RT=lambda p,a,cx=12,cy=12:(lambda c,s:p.transform(c,s,-s,c,cx-c*cx+s*cy,cy-s*cx-c*cy))(math.cos(math.radians(a)),math.sin(math.radians(a)))
    both=lambda n,e,a,p:add(n,e,a,p,p)
    grow=lambda p,g:U(p,ex(p,2*g,RJ))
    def over(n,e,a,S,T,lines=(),cuts=(),extra=()):      # T sits in front of S
        o=U(X(line(S),T),line(T));s=U(X(S,grow(T,cut)),T)
        for q in lines:o=U(o,A(q,U(S,T)))
        for q in cuts:s=X(s,q)
        for q in extra:o=U(o,q);s=U(s,q)
        add(n,e,a,o,s)
    def off(p,sl='M4 3.500L20.500 20'):                   # diagonal strike with a clear gap
        return U(X(p,ln(sl,w+2*max(GAP,w*.8),True)),pl(sl))
    RC=lambda S,r=RAD:rd(S,r)
    # --- vehicles
    pk=car(rd(raw('M2 18V12H9.300L10.700 6.300Q13 7.300 15.300 6.300L18.900 12C21 12.200 22 13.200 22 15.200V18Z'),1.1),12,20,(6.5,17.5),2.5);add('pickup','Pickup','بيك أب',*pk)
    vS=rd(raw(dt(2,15,5)+'C17 5 17.800 5.800 18.600 7.600L20.400 11.800C21.500 12.400 22 13.200 22 14.800V18H2Z'),1.5);vn=car(vS,12,21,(6.5,17.5),2.5)
    add('van','Van','فان',U(vn[0],A(V(10.5-h+.25,5,12+w),vS)),X(vn[1],U()) if 0 else U(vn[1],A(B(9.9,5,11.4,12.5),vS)))
    # --- wash
    arch=lambda v:pl(f'M{2+v/2} {21-v/2}V7A{5-v/2} {5-v/2} 0 0 1 {7} {2+v/2}H17A{5-v/2} {5-v/2} 0 0 1 {22-v/2} 7V{21-v/2}',v)
    mcq='M6 18.700V15.200Q6.700 15.900 7.600 15.900L9.100 13.300Q11 13.900 12.900 13.300L15.300 15.900Q18 16.100 18 17.300V18.700Z';mc=raw(mcq);mv=min(w,1.2)
    wl=[circ(9,19.2,1.6),circ(15,19.2,1.6)]
    add('wash_bay','Wash bay','مسار الغسيل',U(arch(w),pl(mcq,mv),*wl,*[V(x-h,4.700,7.700) for x in(8.5,12,15.5)]),U(arch(max(w,1.5)),mc,*wl,*[V(x-h,4.700,7.700) for x in(8.5,12,15.5)]))
    vb_=rd(raw('M2 20V15.500A5.500 5.500 0 0 1 13 15.500V20Z'),1.2);auto('vacuum','Vacuum','شفط',vb_,lines=[circ(7.5,15.800,1.300)],cuts=[circ(7.5,15.8,1.5)],extra=[pl(f'M7.500 10V{7.050+h}A5 5 0 0 1 17.500 {7.050+h}V{21-h}'),H(14.300,22,20-w+1)])
    sb_=rd(raw('M7.500 8H12.500C12.700 11 15 11.500 15 14.500V22H5V14.500C5 11.500 7.300 11 7.500 8Z'),1.3);auto('spray','Spray','بخاخ',sb_,extra=[pl(f'M10 8.500V{2.500+h}M6.500 {2.500+h}H13'),pl('M16.800 3L19.500 2.300M16.800 5.500H20.700M16.800 8L19.500 8.700' if 0 else f'M16.500 {2.500+h}H{21-h}M16.200 {6+.9*hv}L19.200 {7.500+.9*hv}',w)])
    dots=[circ(8,14.300+hv,1.3),circ(15.5,15.600,1.3)];bub2=lambda x,y,q:X(circ(x,y,q),circ(x,y,q-min(w,1.2)))
    auto('sponge','Sponge','إسفنجة',box(2,22,10,20),lines=dots,cuts=dots,extra=[bub2(8,5.200,2.600),bub2(14.500,5.900,2.100)])
    auto('bucket','Bucket','دلو',rd(raw(dt(4,20,9)+'L18 22H6Z'),1.6),lines=[bar(13.5)],cuts=[bar(13.5,cut)],extra=[X(pl(f'M{5+h} 11A{7-h} {8.5-h} 0 0 1 {19-h} 11'),B(0,9.3,24,24))])
    both('dry','Dry','تجفيف',pl(f'M{2+h} 9H13.500A2.800 2.800 0 1 0 10.900 5.200M{2+h} 13H18A2.800 2.800 0 1 1 15.600 17.200M{2+h} 17H10A2 2 0 1 1 8.200 19.900'))
    tr=rd(P((12,6.8),(18.3,13.4),(16.300,13.4),(20.4,19),(3.6,19),(7.700,13.4),(5.700,13.4)),.8)
    auto('air_freshener','Air freshener','معطر',tr,extra=[X(circ(12,4.2,2.2),circ(12,4.2,2.2-min(w,1.1))),M(18.5,22),pl('M12 6V8')])
    sh=rd(raw('M12 2L20 5V11.500C20 16.500 16.800 20 12 22C7.200 20 4 16.500 4 11.500V5Z'),1.1);t2=lambda v:pl(TK(10.900,14.900,2.700,5.200),v)
    auto('protect','Protection','حماية',sh,lines=[t2(w)],cuts=[t2(mk)])
    pc=lambda v:pl(f'M7 {10+.8*hv}L9 {9+.9*hv}V{15.700-.5*hv}M12.800 {9.200+.8*hv}H17.200L14.400 {15.700-.5*hv}',v);auto('plate','Number plate','رقم اللوحة',box(2,22,5-hv,19+hv),lines=[pc(w)],cuts=[pc(mk)])
    ct=pl('M8 4.500L10.500 6.900L15.200 2.900' if 0 else TK(10.300,6.100,2.300,3.900));add('car_ready','Car ready','السيارة جاهزة',U(spt[0],ct),U(spt[1],ct))
    dS=rd(raw('M12 1.300C14.600 5.900 19 9.800 19 15A7 7 0 0 1 5 15C5 9.800 9.400 5.900 12 1.300Z'),1);auto('water','Water','ماء',dS)
    # --- cafe
    auto('tea','Tea','شاي',cup,lines=[bt('M8 9V13'),R(6.3,12.5,9.7,16.3,.4)],cuts=[bt('M8 9V13',mk),R(6.3,12.5,9.7,16.3,.4)],extra=[V(9.500,3,7)]);T_=I.pop();add(*T_[:3],U(T_[3],hd),X(U(cup,hs,V(9.500,3,7)),bt('M8 9V13',mk),R(6.3,12.5,9.7,16.3,.4)))
    ec=rd(raw(dt(5,16,9)+'V12.500A4 4 0 0 1 12 16.500H9A4 4 0 0 1 5 12.500Z'),.9);eh=X(ring(16,12.200,2.9),B(0,0,15.6-h,24))
    add('espresso','Espresso','إسبريسو',U(line(ec),eh,H(1,19,19),V(10-h+.5,3,7)),U(ec,X(X(circ(16,12.2,2.9),circ(16,12.2,1.4)),B(0,0,14.8,24)),H(1,19,19,mk),V(10-h+.5,3,7)))
    E_=I.pop();add(*E_[:3],*[TR(q,1.500,0) for q in E_[3:5]])
    jb=box(5,17,8,22);auto('juice','Juice','عصير',jb,lines=[lr(11,15.3,3)],cuts=[ov(11,15.3,2.6)],extra=[X(pl(f'M11 9V4.500L18.500 {2+h}'),jb)]);J_=I.pop();add(*J_[:3],*[TR(q,.5,0) for q in J_[3:5]])
    bt_=rd(raw('M9 6H15V8.300C15 9.600 17 10.300 17 12.500V22H7V12.500C7 10.300 9 9.600 9 8.300Z'),1.1)
    auto('water_bottle','Water bottle','ماء معبأ',bt_,lines=[bar(14.500)],cuts=[bar(14.500,cut)],extra=[H(9,15,2,max(w,1.8))])
    el=circ(12,12,7,10.200);cv=lambda v:RT(A(pl('M12 1C7.200 8 16.800 16 12 23',v),el),38)
    add('beans','Coffee beans','حبوب القهوة',U(RT(line(el),38),cv(w)),X(RT(el,38),cv(mk)))
    auto('milk','Milk','حليب',rd(raw('M5 10.500L8 5.500V2H16V5.500L19 10.500V22H5Z'),1.4),lines=[bar(5),bar(10.300)],cuts=[bar(5,cut),bar(10.300,cut)])
    ck=X(circ(12,12,10),circ(20.3,4.5,4.2));cd=[circ(9,8.6,1.3),circ(8.8,15,1.3),circ(14.8,14,1.3)]
    auto('cookie','Cookie','كوكيز',rd(ck,.8),lines=cd,cuts=cd)
    sp3=[RT(pl(f'M11.300 {5.3+1.2*hv}L12.700 {5.3+1.2*hv}',1.4),q) for q in(50,170,290)]
    add('donut','Donut','دونات',U(ring(12,12,10),lr(12,12,3.8),*sp3),X(circ(12,12,10),circ(12,12,2.500,3.200),*sp3))
    bn=rd(raw('M3 11C3 6.500 7 4 12 4S21 6.500 21 11Z'),1);bb2=rd(raw('M3 16H21V17A4 4 0 0 1 17 21H7A4 4 0 0 1 3 17Z'),.9)
    add('sandwich','Sandwich','ساندويتش',U(line(bn),line(bb2),H(2,22,13.500-h)),U(bn,bb2,H(2,22,13.500-h)))
    ib=rd(raw('M5 11.500V9A7 7 0 0 1 19 9V11.500Z'),1);ic_=rd(P((6.700,13 if 0 else 11),(17.3,11),(12,22.4)),.8)
    add('ice_cream','Ice cream','آيس كريم',U(line(ib),A(line(rd(P((4.9,5),(19.1,5),(12,22.4)),.8)),B(0,11.500-w*.4,24,24))),U(ib,X(ic_,B(0,0,24,11.6+GAP))))
    both('food','Food','طعام',TR(pl(f'M7 {2+h}V{22-h}M{4-h+.5} {2+h}V7A{3+h-.5} 3 0 0 0 {10+h-.5} 7V{2+h}M17 {22-h}V{2+h}C{13.3+1.6*hv} 4 {12.6+1.6*hv} 8 {12.6+1.6*hv} 13.500H17'),1.500,0))
    fl_=rd(raw('M12.300 1.300C13 6.500 19 9 19 15A7 7 0 0 1 5 15C5 11.500 7 9.500 8 7.300C8.700 8.900 9.600 9.700 10.700 9.900C10.200 7 10.800 3.600 12.300 1.300Z'),1);auto('hot','Hot','ساخن',fl_)
    arm=U(pl(f'M12 12V{2+h}'),pl('M9.500 4L12 6.500L14.500 4',fine));both('cold','Cold','بارد',U(*[RT(arm,60*i) for i in range(6)]))
    lf=rd(raw('M5.300 18.700C1.500 11 7.500 3.500 21 3C21.500 15.500 13.500 22.500 5.300 18.700Z'),.7);lv=lambda v:pl('M3 21L14 10',v)
    add('plant_based','Plant based','نباتي',U(line(lf),lv(w)),U(X(lf,lv(mk)),A(lv(w),B(0,18,6,24))))
    # --- booking and payment
    wS=box(2,20.500,5,20);auto
    over('wallet','Wallet','المحفظة',wS,R(14,10,22,15.500,1.6),extra=[])
    cc=X(circ(12,12,3.2),circ(12,12,3.2-1.18*w,3.2-.85*w)) if w<2.2 else circ(12,12,3)
    auto('cash','Cash','نقدًا',box(2,22,6,18),lines=[lr(12,12.2,3.1),circ(6,12.2,1),circ(18,12.2,1)],cuts=[circ(12,12.2,2.200,2.700),circ(6,12.2,1),circ(18,12.2,1)])
    tk_=X(box(2,22,5,19),circ(2,12,2.2),circ(22,12,2.2));ds=lambda v:[V(14-v/2,y,y+2.9,v) for y in(8.200,13.400)]
    auto('coupon','Coupon','قسيمة',rd(tk_,.5),lines=ds(w),cuts=ds(mk))
    both('discount','Discount','خصم',U(pl('M5 19L19 5'),ring(6.5,6.5,3.5),ring(17.5,17.5,3.5)))
    q3=[(3,3),(14,3),(3,14)];qd=U(R(14,14,17,17,.4),R(18,18,21,21,.4),R(14,19,16,21,.3),R(19,14,21,16,.3))
    add('qr_code','QR code','رمز QR',U(*[line(R(x,y,x+7,y+7,1)) for x,y in q3],*[B(x+2.7,y+2.7,x+4.3,y+4.3) for x,y in q3],qd),U(*[line(R(x,y,x+7,y+7,1)) for x,y in q3],*[B(x+2.7,y+2.7,x+4.3,y+4.3) for x,y in q3],qd))
    cr=pl(f'M{3+h} 7.500V5A{2-h+.8} {2-h+.8} 0 0 1 {5.300} {3+h}H7.500');both('scan','Scan','مسح',U(*[RT(cr,90*i) for i in range(4)],H(6,18,12-h)))
    both('refund','Refund','استرداد',pl(f'M{7.800+h} 3.750L{2.300+h} 9.250L{7.800+h} 14.750M{2.7+h} 9.250H15.500A5.375 5.375 0 0 1 15.400 {21-h}H7.500'))
    cs=crn(12,13.200,.6,1);cw=lambda v:X(cs,inset(cs,min(v,1.5)));auto('membership','Membership','العضوية',box(2,22,4,20),lines=[cw(w)],cuts=[cw(mk)])
    sr=rd(P(*[(12+(11.400 if i%2==0 else 5.3)*math.sin(math.pi*i/5),13.000-(11.400 if i%2==0 else 5.3)*math.cos(math.pi*i/5)) for i in range(10)]),.8);auto('star','Star','نجمة',sr)
    both('history','History','السجل',pl(f'M{3+h} 4.300V8.700H7.500M{3.4+h} 8.300A8.700 8.700 0 1 1 {2.700+h} 13M12 7.300V12.300L15.300 14.300'))
    both('subscription','Subscription','اشتراك',pl('M4 11V9.500A3.500 3.500 0 0 1 7.500 6H19.500M16.700 3L19.700 6L16.700 9M20 13V14.500A3.500 3.500 0 0 1 16.500 18H4.500M7.300 15L4.300 18L7.300 21'))
    cx=lambda v:pl('M9.500 13L14.500 18M14.500 13L9.500 18',v);ar=lambda v:pl('M8 15.500H15.500M13 12.800L15.700 15.500L13 18.200',v)
    for n,e,a,mkf in(('cancel_booking','Cancel booking','إلغاء الحجز',cx),('reschedule','Reschedule','تغيير الموعد',ar)):add(n,e,a,U(line(cal),A(bar(9),cal),mkf(w),*cp),U(X(cal,bar(9,cut),mkf(mk)),*cp))
    # --- places
    mS=rd(P((3,5),(9,3),(15,5),(21,3),(21,19),(15,21),(9,19),(3,21)),.9);auto('map','Map','الخريطة',mS,lines=[V(9-h,0,24),V(15-h,0,24)],cuts=[B(9-cut/2,0,9+cut/2,24),B(15-cut/2,0,15+cut/2,24)])
    da=lambda v:pl(f'M9 {14.6-1.2*hv}V13A2 2 0 0 1 11 11H15M12.800 8.300L15.500 11L12.800 13.700',v);auto('directions','Directions','الاتجاهات',rd(P((12,1.2),(22.8,12),(12,22.8),(1.2,12)),1.9),lines=[da(w)],cuts=[da(mk)])
    pp=lambda v:pl(f'M9.700 17V{7+1.4*hv}H12.800A{3.2-.7*hv} {3.2-.7*hv} 0 0 1 12.800 13.400H9.700',v);auto('parking','Parking','موقف',box(3,21,3,21),lines=[pp(w)],cuts=[pp(mk)])
    aw=rd(raw('M5 3Q12 4 19 3L22 10H2Z'),1.1);sb=R(4,6,20,21);sd=B(9.5,14,14.5,26)
    add('branch','Branch','الفرع',U(line(aw),X(line(sb),aw),A(line(rd(sd,.8)),sb)),U(aw,X(sb,B(0,0,24,10+GAP),rd(sd,.8))))
    X_=I.pop();add(*X_[:3],X(X_[3],inset(rd(sd,.8),w)),X_[4])
    wf=U(pl('M3 9.300A12.700 12.700 0 0 1 21 9.300M6.700 13.500A7.500 7.500 0 0 1 17.300 13.500'),circ(12,18.200,1.7));both('wifi','Wi-Fi','واي فاي',wf)
    sf=U(box(5,19,5,15),R(2,10,22,18,2));sf_=U(X(line(R(5,5,19,16,2)),B(0,10,24,24)),pl(f'M{5.5} 13.500H18.500'))
    add('lounge','Waiting lounge','صالة الانتظار',U(line(R(2,10,22,18,2)) if 0 else X(U(line(sf)),B(30,30,31,31)),pl('M6.500 11V14H17.500V11'),V(5,17,20.5),V(19-w,17,20.5)),U(X(sf,pl('M6.500 9.500V14H17.500V9.500',cut)),V(5,17,20.5,max(w,1.5)),V(19-max(w,1.5),17,20.5,max(w,1.5))))
    mq=rd(raw('M3 21V14.500C3 10.500 10.800 10.500 12 5C13.200 10.500 21 10.500 21 14.500V21Z'),1.500);md=rd(raw('M9.300 26V17.200A2.700 2.700 0 0 1 14.700 17.200V26Z'),.3)
    add('prayer_room','Prayer room','المصلى',U(X(line(mq),inset(md,w)),A(line(md),mq),M(2,8)),U(X(mq,md),M(2,8)))
    fg=U(circ(6.5,4.2,2.1),R(4,7.3,9,14.500,1.5),V(4.900,12,22,1.500),V(6.700,12,22,1.500));wg=U(circ(17.5,4.2,2.1),rd(P((16.2,7.3),(18.8,7.3),(21,16),(14,16)),.8),V(15.700,14,22,1.500),V(17.800,14,22,1.500))
    mb=rd(P((2.2,9.200),(11.2,9.2),(9.2,22),(4.2,22)),1.7);wb=rd(P((15.3,9.200),(19.3,9.2),(21.9,22),(12.700,22)),1.7)
    add('restroom','Restroom','دورة المياه',U(Oring(6.7,5,3,w),Oring(17.3,5,3,w),line(mb),line(wb)),U(circ(6.7,5,3),circ(17.3,5,3),mb,wb))
    es=box(3,13,3,21,k=.35);bo=rd(P((9.1,6.3),(5.300,13),(7.300,13),(6.9,17.600),(10.700,10.800),(8.700,10.800)),.35)
    bz=lambda v:pl('M9.300 7.200L6.400 12.200H9.600L6.700 17.200',v)      # bolt drawn with the pen
    auto('ev_charging','EV charging','شحن كهربائي',es,lines=[bz(w)],cuts=[bz(mk)],extra=[pl(f'M13 13H14.500A1.500 1.500 0 0 1 16 14.500V17A2.300 2.300 0 0 0 20.700 17V9L17.700 6')])
    # --- messages and feedback
    ml=box(2,22,4,20);mf=lambda v:pl('M2.800 7.700L12 13.500L21.200 7.700',v);auto('mail','Email','البريد',ml,lines=[mf(w)],cuts=[mf(cut)])
    sn=rd(P((2,3),(22.8,12),(2,21),(4.800,12)),.8);auto('send','Send','إرسال',sn,lines=[bt('M4 12H12')],cuts=[B(3,12-cut/2,12,12+cut/2)])
    nd=[(18,5),(6,12),(18,19)];add('share','Share','مشاركة',U(X(pl('M18 5L6 12L18 19'),*[circ(x,y,2.5) for x,y in nd]),*[ring(x,y,3) for x,y in nd]),U(pl('M18 5L6 12L18 19'),*[circ(x,y,3) for x,y in nd]))
    cm=rd(U(R(2,6,22,20),rd(P((8.5,3),(15.5,3),(17.5,8),(6.5,8)),1)),.5);auto('camera','Camera','الكاميرا',cm,lines=[lr(12,13,4)],cuts=[X(circ(12,13,4),circ(12,13,2.200,2.700))])
    im=box(3,21,3,21);mm=lambda v:pl('M2 17.500L8.500 11.500L13 16L16 13.300L22 18.500',v);auto('image','Photo','صورة',im,lines=[mm(w),circ(15.800,8.200,1.6)],cuts=[mm(cut),circ(15.8,8.2,1.5)])
    gl=circ(12,12,10);ge=circ(12,12,4.6,10);auto('language','Language','اللغة',gl,lines=[bar(12-h),X(ge,inset(ge,w))],cuts=[bar(12-cut/2,cut),X(ge,inset(ge,cut))])
    ht=rd(raw('M12 21.600C5 16.300 2 12.500 2 8.600A5.300 5.300 0 0 1 12 6.100A5.300 5.300 0 0 1 22 8.600C22 12.500 19 16.300 12 21.600Z'),1);auto('favourite','Favourite','المفضلة',ht)
    ey=[circ(8.6,9.500,1.25),circ(15.4,9.500,1.25)]
    for n,e,a,mq_ in(('happy','Happy','راضٍ','M7.500 14A5.200 5.200 0 0 0 16.500 14'),('unhappy','Unhappy','غير راضٍ',f'M{7.8+.9*hv} 17A5.200 5.200 0 0 1 {16.2-.9*hv} 17')):auto(n,e,a,gl,lines=ey+[pl(mq_)],cuts=ey+[pl(mq_,mk)])
    dc=P((4,2),(14,2),(20,8),(20,22),(4,22));dc=rd(dc,1.6);fo=lambda v:pl(f'M13.500 2V8.500H20',v);auto('document','Document','مستند',dc,lines=[fo(w),H(8,16,13),H(8,13,17)],cuts=[fo(cut),H(8,16,13,mk),H(8,13,17,mk)])
    # --- account
    gr=rd(U(circ(12,12,7.6),*[RT(rd(P((10.3,2),(13.7,2),(14.6,7),(9.4,7)),.3),45*i) for i in range(8)]),.6);auto('settings','Settings','الإعدادات',gr,lines=[lr(12,12,3.500)],cuts=[circ(12,12,2.600,3.200)])
    lk=box(4,20,10,22);kh=lambda v:M(14.2,17.800,v);sk_=X(pl(f'M{8} 11V7A4 4 0 0 1 16 7V11'),lk);auto('lock','Lock','قفل',lk,lines=[kh(w)],cuts=[kh(mk)],extra=[sk_])
    ye=rd(raw('M2 12C4.700 7.300 8 5 12 5S19.300 7.300 22 12C19.300 16.700 16 19 12 19S4.700 16.700 2 12Z'),.8);eo=U(line(ye),lr(12,12,3.300));es_=U(X(ye,circ(12,12,4.2)),ov(12,12,2.800))
    add('show','Show','إظهار',eo,es_);add('hide','Hide','إخفاء',off(line(ye)),off(ye))
    both('log_out','Log out','تسجيل الخروج',pl(f'M10 {3+h}H6A3 3 0 0 0 {3+h} 6V18A3 3 0 0 0 6 {21-h}H10M9.500 12H{20.800-h}M{16.100-h} 7.300L{20.800-h} 12L{16.100-h} 16.700'))
    pn=rd(P((2.400,21.600),(3.400,16.200),(16.700,2.900),(21.100,7.300),(7.800,20.600)),1);pe=lambda v:bt('M12.900 5.100L18.900 11.100',v);auto('edit','Edit','تعديل',pn,lines=[pe(w)],cuts=[pe(cut)])
    bk=rd(P((5,5),(19,5),(18,22),(6,22)),1.7);tl=lambda v:[V(10-v/2,10,18,v),V(14-v/2,10,18,v)]
    add('delete','Delete','حذف',U(A(line(rd(P((5,1),(19,1),(18,22),(6,22)),1.7)),B(0,5.5,24,24)),H(3,21,5),pl(f'M9 5V{2+h}H15V5'),*tl(w)),U(X(A(rd(P((5,1),(19,1),(18,22),(6,22)),1.7),B(0,8,24,24)),*tl(mk)),H(3,21,5,max(w,1.8)),pl(f'M9 5V{2+h}H15V5')))
    h2=circ(9,8,4);t3=rd(raw('M2 20.500C2 16.500 4.800 14 9 14S16 16.500 16 20.500Z'),1);u2=pl('M14.700 4.300A4 4 0 0 1 14.700 11.700M17.700 14.600C19.900 15.500 {0} 17.500 {0} 19.700'.format(21.9-h)+'')
    add('users','Family and friends','العائلة والأصدقاء',U(line(h2),line(t3),u2),U(h2,t3,u2))
    gh=rd(P((12,2.6),(22,8),(22,21),(2,21),(2,8)),1.7);gd=B(6,12,18,30);add('garage','My garage','سياراتي',U(X(line(gh),inset(rd(gd,.8),w)),A(line(rd(gd,.8)),gh),A(B(6,16,18,16+w),gd)),U(X(gh,rd(gd,.8)),B(6.0,14,18,15.500),B(6,17.500,18,19)) if 0 else U(X(gh,rd(gd,.8)),B(5.500,16,18.500,16+max(w,1.500))))
    be_=[x for x in I if x[0]=='alerts'][0];add('alerts_off','Alerts off','إيقاف التنبيهات',off(be_[3]),off(be_[4]));O_=I.pop();add(*O_[:3],crumb(O_[3]),crumb(O_[4]))
    # --- status
    for n,e,a,g_ in(('info','Info','معلومات',lambda v:U(circ(12,7.6,1.15),M(11,17,v))),('success','Success','تم بنجاح',lambda v:pl(TK(10.700,15.500,3,5.900),v)),('error','Error','خطأ',lambda v:pl('M8.500 8.500L15.500 15.500M15.500 8.500L8.500 15.500',v))):auto(n,e,a,gl,lines=[g_(w)],cuts=[g_(mk)])
    wt_=rd(P((12,1.5),(23.2,21.2),(.8,21.2)),1.7);wm=lambda v:U(M(9,14.300,v),circ(12,17,1.1));auto('warning','Warning','تحذير',wt_,lines=[wm(w)],cuts=[wm(mk)])
    hg=raw('M6 3V7L10.700 12L6 17V21H18V17L13.300 12L18 7V3Z');ho=raw('M6 -4V7L10.700 12L6 17V28H18V17L13.300 12L18 7V-4Z');add('pending','Pending','قيد الانتظار',U(A(line(ho),B(0,2.500,24,21.500)),H(4,20,2),H(4,20,22-w)),U(rd(hg,.5),H(4,20,2,mk),H(4,20,22-mk,mk)))
    ofw=off(wf);keep=Path();kp=keep.getPen()
    for c_ in ofw.contours:
        if abs(c_.area)>2.6 and not(c_.bounds[0]>13 and c_.bounds[1]>9):c_.draw(kp)
    both('offline','Offline','غير متصل',keep)
    # --- controls
    ctl('remove','Remove','إنقاص',pl(f'M{4+h} 12H{20-h}'))
    nx=[x for x in I if x[0]=='next'][0][3];ctl('back','Back','رجوع',RT(nx,180))
    ch=pl('M8.800 5.500L15.300 12L8.800 18.500')
    for n,e,a,r_ in(('chevron_right','Chevron right','سهم يمين',0),('chevron_left','Chevron left','سهم يسار',180),('expand','Expand','توسيع',90),('collapse','Collapse','طي',270)):ctl(n,e,a,RT(ch,r_))
    mr=max(w,1.6)*.9;ctl('more','More','المزيد',U(circ(5,12,mr),circ(12,12,mr),circ(19,12,mr)))
    ctl('open_link','Open link','فتح الرابط',pl(f'M11 {4+h}H6A3 3 0 0 0 {3+h} 7V18A3 3 0 0 0 6 {21-h}H17A3 3 0 0 0 {20-h} 18V13M15 {3+h}H{21-h}V9M{21-h} {3+h}L11.500 12.500'))
    tray=f'M{4+h} 16V18A{3-h} {3-h} 0 0 0 7 {21-h}H17A{3-h} {3-h} 0 0 0 {20-h} 18V16'
    ctl('download','Download','تنزيل',pl(f'M12 {3+h}V15M7.300 10.400L12 15.100L16.700 10.400'+tray));ctl('upload','Upload','رفع',pl(f'M12 15.500V{3.300+h}M7.300 {8.000+h}L12 {3.300+h}L16.700 {8.000+h}'+tray))
    cf=R(8,8,21,21);cbk=R(3,3,16,16);over('copy','Copy','نسخ',cbk,cf)
    auto('play','Play','تشغيل',rd(P((6,2.600),(21.500,12),(6,21.400)),1.5));auto('pause','Pause','إيقاف مؤقت',U(R(5,4,10,20,1.2),R(14,4,19,20,1.2)))
    ctl('sort','Sort','ترتيب',pl(f'M8 {4+h}V19.500M4 15.700L8 19.700L12 15.700M16 {20-h}V4.500M12.500 8L16 4.500L20 8' if 0 else 'M7.500 4.500V19M3.700 15.400L7.500 19.200L11.300 15.400M16.500 19.500V5M12.700 8.600L16.500 4.800L20.300 8.600'))
    gg=U(*[R(x,y,x+8,y+8,1.5) for x in(3,13) for y in(3,13)]);auto('grid','Grid view','عرض شبكي',gg)
    ctl('list','List view','عرض قائمة',U(*[U(circ(4.2,y,1.2),pl(f'M9 {y}H{21-h}')) for y in(6,12,18)]))
    ctl('refresh','Refresh','تحديث',pl('M20 4V9H15M19.600 8.800A8.500 8.500 0 1 0 20.300 13.500'))
    # --- conditions
    ry=pl(f'M12 {2+h}V4.300');auto('sunny','Sunny','مشمس',circ(12,12,4.8),extra=[RT(ry,45*i) for i in range(8)])
    cl=U(circ(8,10.3,5),circ(14,8.8,5.8),B(8,9,17.800,15.300),circ(17.800,11.500,3.8));auto('rain','Rain','ممطر',cl,extra=[pl('M8 17.700V20M12 18.600V20.900M16 17.700V20')])
    auto('night','Night','ليلي',rd(X(circ(11.8,12.2,9.8),circ(17,7.5,8.2)),.8))
    # --- staff
    cb=R(4,4,20,22);cp2=R(8,2,16,6.5+2*hv,1.2);cl2=lambda v:[pl(TK(10.900,17.100,2.700,5.100),v)]
    over('checklist','Checklist','قائمة المهام',cb,cp2,lines=cl2(w),cuts=cl2(mk))
    add('reports','Reports','التقارير',U(*[line(R(x,y,x+5,21,1)) for x,y in((3,12),(9.5,4),(16,8.5))]),U(*[R(x,y,x+5,21,1) for x,y in((3,12),(9.5,4),(16,8.5))]))
    bS=box(3,21,3,21);auto('stock','Stock','المخزون',bS,lines=[bar(8),H(9.5,14.5,12)],cuts=[bar(8,cut),H(9.5,14.5,12,mk)])
    id_=box(2,22,5,20);pf=lambda v:U(circ(8.300,10.500-.3*hv,1.9-.4*hv),pl(f'M5.500 {16.2+.3*hv}A2.850 2.400 0 0 1 11.100 {16.2+.3*hv}',v),H(14,19,12.500-v/2,v));auto('staff_id','Staff ID','بطاقة الموظف',id_,lines=[pf(w)],cuts=[pf(mk)],extra=[H(9,15,2)])
    pb=R(2,8,22,17);pt=B(7,3,17,9);po=R(7,13,17,21,1);over('print','Print','طباعة',U(pb,R(7,3,17,10,.9)),po,lines=[B(7,8,17,8+w)],cuts=[B(7,7,17,7+cut)])
    EX_NAMES=[x[0] for x in I[N3:]]
    I=[x[:3]+tuple(TR(q,0,-1) for q in x[3:5]) if x[0] in('sport','suv','hatch','pickup','van') else x[:3]+tuple(TR(q,0,.9) for q in x[3:5]) if x[0] in('rinse','foam','car_ready','staff_id') else x for x in I]
    G=['Wash']*N1+['Cafe']*(N2-N1)+['App']*(N3-N2)+['Controls']*(len(I)-N3)
    out=[(g,)+x for g,x in zip(G,I)]
    if w>1.77:                     # optical correction: the busiest icons stop at 1.75, so their gaps stay open
        c={x[1]:x for x in make(1.75)};out=[c[x[1]] if x[1] in FINE else x for x in out]
    return out
# Stroke in px measured from Google's own files (menu, Material Symbols Rounded)
PX={20:{200:.667,300:1.083,400:1.5},24:{200:1.,300:1.5,400:2.},40:{200:1.41,300:2.094,400:2.778},48:{200:1.538,300:2.269,400:3.}}
wu=lambda z,wt:PX[z][wt]*24/z
_make=make
def make(w):
    """The solver can fail on exact coincidences. Draw at w and a hair either side; keep a drawing only if another agrees."""
    T=[]
    for e in(0,.0013,-.0017,.0031,-.0037):T.append(_make(w+e))if len(T)<3 else None
    out=[];more={}
    for k,x in enumerate(T[0]):
        C=[t[k] for t in T];a=lambda y:(abs(y[4].area),abs(y[5].area),len(list(y[4].contours)),len(list(y[5].contours)))
        near=lambda p,q:abs(p[0]-q[0])<.25 and abs(p[1]-q[1])<.25 and p[2:]==q[2:]
        for y in C:
            if sum(near(a(y),a(z)) for z in C)>=2:out.append(y);break
        else:
            for e in(.0031,-.0037,.0059,-.0067,.0091):
                if e not in more:more[e]=_make(w+e)
                C.append(more[e][k]);ok=[y for y in C if sum(near(a(y),a(z)) for z in C)>=2]
                if ok:out.append(ok[0]);break
            else:raise RuntimeError((x[1],w,[a(y) for y in C]))
    return out
