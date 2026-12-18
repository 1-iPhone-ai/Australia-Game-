from revised import *
import copy, json
def mc2(drivers,year,lam,mu,sq='uneven',overrides=None,n=20000,seed=7):
    rng=np.random.default_rng(seed)
    W,A=alloc(drivers,year,overrides)
    sqv=np.array([1.0 if s==sq else 0 for s in S]); U=np.array([1/3]*3); R=np.array(PRIOR)
    out=np.zeros((n,3))
    for i in range(n):
        w=rng.dirichlet(W*40)
        a=A*100+rng.normal(0,7,A.shape); sh=rng.normal(0,6)
        a[:,2]+=sh; a[:,0]-=sh/2; a[:,1]-=sh/2
        a=np.clip(a,0,None); a=a/a.sum(1,keepdims=True)
        l=lam*rng.uniform(0.5,1.5); m=mu*rng.uniform(0,2.0); t=rng.uniform()
        pr=t*U+(1-t)*R
        out[i]=(1-l-m)*(w@a)+l*pr+m*sqv
    return np.percentile(out,10,0),np.percentile(out,90,0),out
def rnd5(x): return round(x*20)/20
def pub(lo,hi): return [max(0,rnd5(lo-0.05)), min(1,rnd5(hi+0.05))]
res={}
d=revdrivers()
regions={'global':(None,'uneven')}
for r,v in D['regional'].items():
    regions[r]=(v['driver_overrides_2030_2040'],v['status_quo_scenario'])
for r,(ov,sq) in regions.items():
    res[r]={}
    for y in (2030,2035,2040):
        c,p=central(d,y,LAM[y],MU[y],sq,PRIOR,ov)
        lo,hi,_=mc2(d,y,LAM[y],MU[y],sq,ov,n=20000 if r=='global' else 10000)
        res[r][y]=dict(pool=p,central=c,p10=lo,p90=hi,pub={s:pub(lo[i],hi[i]) for i,s in enumerate(S)})
        print(r,y,'pool',np.round(p*100,1),'c',np.round(c*100,1),'p10',np.round(lo*100,1),'p90',np.round(hi*100,1),res[r][y]['pub'])
json.dump({r:{y:{k:(v.tolist() if hasattr(v,'tolist') else v) for k,v in yy.items()} for y,yy in rr.items()} for r,rr in res.items()},open('final_res.json','w'),indent=1)
