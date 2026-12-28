import json
F=json.load(open('src/film.json'));S={n:(a,b,o,k) for n,a,b,o,k in F['shots']}
at=lambda n,t:round(S[n][0]+max(0,t-S[n][2])/S[n][3],3);k=lambda n:S[n][3]
end=lambda n:S[n][1];C=[]
def c(n,t,nm,g=1,d=None):
    T=at(n,t)
    if d is not None:d=round(min(d/k(n),end(n)-T+.05),2);C.append([T,nm,g,d])
    else:C.append([T,nm,g])
C+=[[.05,'scan_hum',.8,2.2],[.24,'atoms_out',1,.85],[1.42,'atoms_out',1,.85],[2.36,'latch',.8]]
s=S[2][0];C+=[[s+.12,'sub_pop',1],[s+1.34,'sub_click',1],[s+1.44,'sub_bell',1]]
c(1,.9,'steps',.9,1.4);c(3,.10,'pod_door',1,1.05);c(4,0,'scan_hum',1,2.4);c(5,0,'beam',1,2.3);c(6,.55,'atoms_out',1,1.9)
c(7,.3,'atoms_in',1,2.8);c(7,3.05,'latch',.7);c(9,0,'steps',.9,1.2);c(9,2.5,'clap',1,2.0);c(10,.1,'rover',.9,1.9);c(11,.13,'fork',1);c(12,.05,'ticks',1,1.25)
c(13,.0,'buildup',1,.72);c(13,.75,'breaker',1);c(13,.85,'sparks',1,2.2);T0=S[13][0]+1.1;C.append([round(T0,3),'alarm',.8,round(S[131][1]-T0,2)]);C.append([round(S[131][0]+1.0,3),'knock',1,1.5]);C.append([round(S[131][0]+.1,3),'atoms_in',.9,1.7])
c(14,.05,'pod_door',.9,.95);c(14,.95,'steps',.9,1.75);c(15,.05,'steps',1,1.8);c(16,.36,'cover_click',1);c(17,0,'heartbeat',1,3.9);c(18,1.7,'pod_door',.6,1.0);c(18,2.4,'end_hit',1)
B=dict(sub_bell=1.7,ticks=1.9,steps=1.5,scan_hum=1.35,atoms_out=1.4,atoms_in=1.4,pod_door=1.5,buildup=1.3)
for x in C:x[2]=round(x[2]*B.get(x[1],1),2)
C.sort(key=lambda x:x[0]);json.dump(dict(dur=round(F['shots'][-1][2]+.5,3),sections=dict(tension=0,curious=S[2][0],wonder=S[5][0],light=S[9][0],tension2=S[13][0],uneasy=S[17][0]),cues=C),open('cues.json','w'))
