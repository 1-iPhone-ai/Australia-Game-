import json, numpy as np, copy, sys
P='/home/user/Australia-Game-/research/ai-privacy-sovereignty/scenarios/scenarios.json'
D=json.load(open(P))
S=['expansion','uneven','dominance']
def alloc(drivers, year, overrides=None):
    W=[];A=[]
    for d in drivers:
        a30=np.array([d['scores'][s] for s in S]); a40=np.array([d['scores_2040'][s] for s in S])
        if overrides and d['id'] in overrides:
            a30=np.array(overrides[d['id']]['2030']); a40=np.array(overrides[d['id']]['2040'])
        a={2030:a30,2040:a40,2035:(a30+a40)/2}[year]
        W.append(d['weight']);A.append(a)
    return np.array(W),np.array(A)
def central(drivers,year,lam,mu,sq='uneven',prior=(1/3,1/3,1/3),overrides=None):
    W,A=alloc(drivers,year,overrides)
    pool=W@A
    sqv=np.array([1.0 if s==sq else 0 for s in S])
    return (1-lam-mu)*pool+lam*np.array(prior)+mu*sqv, pool
def mc(drivers,year,lam,mu,sq='uneven',prior=(1/3,1/3,1/3),overrides=None,n=20000,seed=1,mode='A'):
    rng=np.random.default_rng(seed)
    W,A=alloc(drivers,year,overrides)
    out=np.zeros((n,3))
    for i in range(n):
        w=rng.dirichlet(W*40)
        a=A*100+rng.normal(0,7,A.shape)
        sh=rng.normal(0,6)
        if mode=='A':  # shock shifts dominance vs expansion
            a[:,2]+=sh; a[:,0]-=sh
        else:
            a[:,2]+=sh; a[:,1]-=sh
        a=np.clip(a,0,None); a=a/a.sum(1,keepdims=True)
        l=lam*rng.uniform(0.5,1.5); m=mu*rng.uniform(0.5,1.5)
        sqv=np.array([1.0 if s==sq else 0 for s in S])
        out[i]=(1-l-m)*(w@a)+l*np.array(prior)+m*sqv
    return np.percentile(out,10,0),np.percentile(out,90,0)
if __name__=='__main__':
    lamd={2030:.1,2035:.2,2040:.3}; mud={2030:.25,2035:.1,2040:0}
    for y in (2030,2035,2040):
        c,p=central(D['drivers'],y,lamd[y],mud[y]); print(y,'pool',np.round(p*100,1),'central',np.round(c*100,1))
        for mode in 'AB':
            lo,hi=mc(D['drivers'],y,lamd[y],mud[y],n=5000,mode=mode); print('  mc',mode,np.round(lo*100,1),np.round(hi*100,1))
    print(D['model_p10_p90'])
