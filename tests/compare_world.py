"""Compare generated geometry numerically, preserving every object and field."""
import json, math, sys
a,b=(json.load(open(p,encoding="utf-8")) for p in sys.argv[1:3])
def compare(x,y,path="$"):
    if type(x) in (int,float) and type(y) in (int,float):
        assert math.isclose(x,y,rel_tol=0,abs_tol=1e-9), (path,x,y)
    elif isinstance(x,dict):
        assert isinstance(y,dict) and x.keys()==y.keys(),path
        for k in x:compare(x[k],y[k],f"{path}.{k}")
    elif isinstance(x,list):
        assert isinstance(y,list) and len(x)==len(y),path
        for i,(p,q) in enumerate(zip(x,y)):compare(p,q,f"{path}[{i}]")
    else:assert x==y,(path,x,y)
compare(a,b)
print("Generated geometry matches checked-in world")
