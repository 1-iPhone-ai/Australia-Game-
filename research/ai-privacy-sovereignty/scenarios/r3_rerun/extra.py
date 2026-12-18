from revised import *
import json,copy
res=json.load(open('final_res.json'))
pop={'China':1.41,'EU':0.45,'US':0.34,'UK_Australia':0.096}; world=8.2; row=world-sum(pop.values())
out={}
for y in ('2030','2035','2040'):
    A=sum(pop[r]*np.array(res[r][y]['central']) for r in pop)/sum(pop.values())
    B=(sum(pop[r]*np.array(res[r][y]['central']) for r in pop)+row*np.array(res['global'][y]['central']))/world
    out[y]={'modelled_regions_only':np.round(A,3).tolist(),'world_RoW_at_global_central':np.round(B,3).tolist()}
    print(y,'A',np.round(A*100,1),'B',np.round(B*100,1))
print('pop modelled',sum(pop.values()),'row',row)
json.dump(out,open('popw.json','w'))
d=revdrivers()
def c35(dd,lam=LAM,mu=MU,prior=PRIOR,y=2035):
    return central(dd,y,lam[y],mu[y],'uneven',prior)[0]
base=c35(d)
sens=[]
for x in d:
    row_={'driver':x['id']}
    for f in (0.5,1.5):
        dd=copy.deepcopy(d)
        for z in dd:
            if z['id']==x['id']: z['weight']*=f
        tot=sum(z['weight'] for z in dd)
        for z in dd: z['weight']/=tot
        row_[f'x{f}']=np.round((c35(dd)-base)*100,1).tolist()
    dd=copy.deepcopy(d)
    for z in dd:
        if z['id']==x['id']:
            for k in ('scores','scores_2040'):
                z[k]['dominance']-=0.2; z[k]['expansion']+=0.2
    row_['swing20_D_to_E']=np.round((c35(dd)-base)*100,1).tolist()
    sens.append(row_); print(row_)
def shift(ids,frm,to):
    r={}
    for y in (2030,2035,2040):
        dd=copy.deepcopy(d)
        for z in dd:
            if z['id'] in ids:
                for k in ('scores','scores_2040'):
                    z[k][frm]-=0.2; z[k][to]+=0.2
        b=central(d,y,LAM[y],MU[y],'uneven',PRIOR)[0]; c=central(dd,y,LAM[y],MU[y],'uneven',PRIOR)[0]
        r[str(y)]=np.round((c-b)*100,1).tolist()
    return r
shifts={'enforcement_breakthrough (D3,D7: 20pts U->E)':shift(['D3','D7'],'uneven','expansion'),
 'security_shock (D4,D8: 20pts U->D)':shift(['D4','D8'],'uneven','dominance'),
 'privacy_default_win (D5,D6: 20pts D->E)':shift(['D5','D6'],'dominance','expansion'),
 'capability_stall (D1,D2: 20pts D->U)':shift(['D1','D2'],'dominance','uneven')}
print(shifts)
def full(dd,lam,mu,prior):
    return {str(y):np.round(central(dd,y,lam[y],mu[y],'uneven',prior)[0]*100,1).tolist() for y in (2030,2035,2040)}
ptests={'lambda_x0.5':full(d,{k:v*.5 for k,v in LAM.items()},MU,PRIOR),
 'lambda_x1.5':full(d,{k:v*1.5 for k,v in LAM.items()},MU,PRIOR),
 'mu_0':full(d,LAM,{k:0 for k in MU},PRIOR),
 'mu_x2':full(d,LAM,{k:v*2 for k,v in MU.items()},PRIOR),
 'uniform_prior':full(d,LAM,MU,(1/3,)*3),
 'original_parameters (uniform prior; mu .25/.10/0)':full(d,LAM,{2030:.25,2035:.1,2040:0},(1/3,)*3),
 'driver_pool_only (lambda=mu=0)':full(d,{k:0 for k in LAM},{k:0 for k in MU},PRIOR)}
for k,v in ptests.items(): print(k,v)
alt={}
d2=copy.deepcopy(d)
for x in d2:
    if x['id']=='D6': x['scores']=dict(zip(S,[.1,.45,.45])); x['scores_2040']=dict(zip(S,[.1,.4,.5]))
    if x['id']=='D7': x['scores']=dict(zip(S,[.15,.55,.30])); x['scores_2040']=dict(zip(S,[.15,.5,.35]))
alt['R2_D6_D7_reread_revised_params']=full(d2,LAM,MU,PRIOR)
alt['R2_D6_D7_reread_original_params']=full(d2,LAM,{2030:.25,2035:.1,2040:0},(1/3,)*3)
d1=copy.deepcopy(d)
for x in d1:
    if x['id'] in('D1','D2'): x['scores']={s:1/3 for s in S}; x['scores_2040']={s:1/3 for s in S}
alt['R1_D1_D2_neutral_revised_params']=full(d1,LAM,MU,PRIOR)
alt['R1_D1_D2_neutral_original_params']=full(d1,LAM,{2030:.25,2035:.1,2040:0},(1/3,)*3)
alt['original_model']=full(D['drivers'],LAM,{2030:.25,2035:.1,2040:0},(1/3,)*3)
for k,v in alt.items(): print(k,v)
json.dump({'sens':sens,'shifts':shifts,'ptests':ptests,'alt':alt},open('sens.json','w'),indent=1)
