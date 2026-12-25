"""Basic shapes and path operations, on the 24 grid."""
import math,pathops
from pathops import Path,PathOp
from fontTools.svgLib.path import parse_path
from fontTools.pens.svgPathPen import SVGPathPen
TOL=.002                       # fine curve conversion: true circles
def raw(q):
    p=Path();parse_path(q,p.getPen());p.convertConicsToQuads(TOL);p.simplify();return p
def circ(x,y,r,q=None):
    q=q or r;return raw(f'M{x-r} {y}A{r} {q} 0 1 1 {x+r} {y}A{r} {q} 0 1 1 {x-r} {y}Z')
def sp(x,y,r,q=None):
    q=q or r;a,b=.13,.512
    return raw(f'M{x} {y-q}C{x+a*r} {y-b*q} {x+b*r} {y-a*q} {x+r} {y}C{x+b*r} {y+a*q} {x+a*r} {y+b*q} {x} {y+q}C{x-a*r} {y+b*q} {x-b*r} {y+a*q} {x-r} {y}C{x-b*r} {y-a*q} {x-a*r} {y-b*q} {x} {y-q}Z')
def U(*a):
    o=a[0]
    for p in a[1:]:o=pathops.op(o,p,PathOp.UNION)
    return o
def X(a,*b):
    for p in b:a=pathops.op(a,p,PathOp.DIFFERENCE)
    return a
def d(p):
    q=SVGPathPen(None,lambda v:('%.2f'%v).rstrip('0').rstrip('.'));p.draw(q);return q.getCommands()
MJ,RJ=pathops.LineJoin.MITER_JOIN,pathops.LineJoin.ROUND_JOIN
P=lambda *a:raw('M'+'L'.join(f'{x} {y}' for x,y in a)+'Z')
B=lambda x,y,X_,Y:P((x,y),(X_,y),(X_,Y),(x,Y))
