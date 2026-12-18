from scen import *
import copy
REV={'D1':([.15,.40,.45],[.15,.40,.45]),'D2':([.10,.45,.45],[.10,.40,.50]),
     'D4':([.10,.40,.50],[.10,.35,.55]),'D6':([.20,.50,.30],[.20,.45,.35])}
def revdrivers(base=None):
    d=copy.deepcopy(base or D['drivers'])
    for x in d:
        if x['id'] in REV:
            x['scores']=dict(zip(S,REV[x['id']][0])); x['scores_2040']=dict(zip(S,REV[x['id']][1]))
    return d
LAM={2030:.1,2035:.2,2040:.3}; MU={2030:.25,2035:.15,2040:.10}; PRIOR=(.25,.5,.25)
def run(d,lam=LAM,mu=MU,prior=PRIOR,sq='uneven',ov=None,label=''):
    r={}
    for y in (2030,2035,2040):
        c,p=central(d,y,lam[y],mu[y],sq,prior,ov); r[y]=(c,p)
    print(label,' | '.join(f"{y}: pool {np.round(r[y][1]*100,1)} central {np.round(r[y][0]*100,1)}" for y in r))
    return r
if __name__=='__main__':
    d=revdrivers()
    run(D['drivers'],{2030:.1,2035:.2,2040:.3},{2030:.25,2035:.1,2040:0},(1/3,)*3,label='ORIG')
    run(d,label='REVISED')
    run(d,mu={2030:0,2035:0,2040:0},label='REV mu=0')
    run(d,prior=(1/3,)*3,label='REV uniform prior')
    run(d,mu={2030:.25,2035:.1,2040:0},label='REV orig mu')
    run(D['drivers'],{2030:.1,2035:.2,2040:.3},MU,PRIOR,label='ORIG drivers, rev params')
    # R2 rereading on revised
    d2=copy.deepcopy(d)
    for x in d2:
        if x['id']=='D6': x['scores']=dict(zip(S,[.1,.45,.45])); x['scores_2040']=dict(zip(S,[.1,.4,.5]))
        if x['id']=='D7': x['scores']=dict(zip(S,[.15,.55,.30])); x['scores_2040']=dict(zip(S,[.15,.5,.35]))
    run(d2,label='REV + R2 D6/D7')
    run(d2,mu={2030:.25,2035:.1,2040:0},prior=(1/3,)*3,label='REV + R2 D6/D7 orig params')
    d1=copy.deepcopy(d)
    for x in d1:
        if x['id'] in('D1','D2'): x['scores']={s:1/3 for s in S}; x['scores_2040']={s:1/3 for s in S}
    run(d1,label='REV + R1 neutral D1/D2')
