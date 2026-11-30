# Alinha o roteiro à narração SEM Whisper (sem internet): pausas por energia + programação dinâmica com sílabas.
# Uso: python3 tools-extra/align_pausas.py estudio/projects/<slug>   (lê input/script.txt e o voiceover do config.json)
import numpy as np, re, json, sys, math
proj=sys.argv[1]
import subprocess, os
cfg=json.load(open(proj+'/config.json'))
raw=subprocess.run(['ffmpeg','-v','error','-i',os.path.join(proj,cfg['voiceover']),'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout
x=np.frombuffer(raw,np.float32); hop=160; nn=len(x)//hop
db=20*np.log10(np.sqrt((x[:nn*hop].reshape(nn,hop)**2).mean(1))+1e-9); n=len(db); fr=0.01
txt=open(proj+'/input/script.txt',encoding='utf8').read()
words=txt.split()
thr=np.percentile(db,20)+(np.percentile(db,80)-np.percentile(db,20))*0.25; sp=db>thr
# speech start/end
first=np.argmax(sp)*fr; last=(n-np.argmax(sp[::-1]))*fr
sil=[];i=0
while i<n:
  if not sp[i]:
    j=i
    while j<n and not sp[j]: j+=1
    a,b=i*fr,j*fr
    if b-a>=0.12 and a>first and b<last: sil.append((a,b))
    i=j
  else: i+=1
NUM={'7':'sete'}
def syl(w):
  w=w.lower(); w=NUM.get(re.sub(r'\W','',w),w)
  return max(1,len(re.findall(r'[aeiouáéíóúâêôãõày]+',w)))
S=[syl(w) for w in words]; cum=np.concatenate([[0],np.cumsum(S)])
def punct(w):
  if re.search(r'[.!?]["”]?$',w): return 2
  if re.search(r'[,;:]["”]?$',w): return 1
  return 0
P=[punct(w) for w in words[:-1]]
speech=(last-first)-sum(b-a for a,b in sil); rate=speech/cum[-1]
# DP: state (k silences used, gap g matched to silence k). boundaries: start(first) ... end(last)
G=len(words)-1; K=len(sil)
INF=1e18
# nodes: (gapIndex, silIndex) ; start node gap=-1 at time first (sil end=first)
def seg_cost(w0,w1,t0,t1):  # words w0..w1-1 spoken in [t0,t1]
  exp=(cum[w1]-cum[w0])*rate; act=t1-t0
  if act<=0: return INF
  return 6*math.log(act/exp)**2*min(1,(cum[w1]-cum[w0])/4)
def gap_cost(g,k):
  p=P[g]; d=sil[k][1]-sil[k][0]
  return {2:-1.5,1:-0.8,0:0.6}[p] - min(d,0.6)*0.5
def skip_sil(k): d=sil[k][1]-sil[k][0]; return 1.8*min(d,0.6)/0.6+0.1
def unmatched_gap(g): return {2:2.0,1:0.6,0:0}[P[g]]
# precompute unmatched gap prefix and skip-sil prefix
UG=np.concatenate([[0],np.cumsum([unmatched_gap(g) for g in range(G)])])
SK=np.concatenate([[0],np.cumsum([skip_sil(k) for k in range(K)])])
best={(-1,-1):(0,None)}
nodes=[(-1,-1)]
# iterate k ascending
dp=np.full((G+1,K+1),INF); bp={}
# index shift: gap g -> g+1, sil k -> k+1; (0,0) start
dp[0,0]=0
for k in range(1,K+1):
  for g in range(1,G+1):
    if P[g-1]==0 and (sil[k-1][1]-sil[k-1][0])<0.15: pass
    gc=gap_cost(g-1,k-1); bestv=INF; arg=None
    for k0 in range(0,k):
      for g0 in range(max(0,g-60),g):
        v=dp[g0,k0]
        if v>=INF: continue
        t0=first if k0==0 else sil[k0-1][1]; t1=sil[k-1][0]
        c=v+seg_cost(g0,g,t0,t1)+(UG[g-1]-UG[g0])+(SK[k-1]-SK[k0])
        if c<bestv: bestv=c; arg=(g0,k0)
    if arg: dp[g,k]=bestv+gc; bp[(g,k)]=arg
# end
bestv=INF;arg=None
for k0 in range(K+1):
  for g0 in range(max(0,G+1-60),G+1):
    v=dp[g0,k0]
    if v>=INF: continue
    t0=first if k0==0 else sil[k0-1][1]
    c=v+seg_cost(g0,len(words),t0,last)+(UG[G]-UG[g0])+(SK[K]-SK[k0])
    if c<bestv: bestv=c; arg=(g0,k0)
path=[];cur=arg
while cur and cur!=(0,0): path.append(cur); cur=bp.get(cur)
path=path[::-1]
bounds=[(0,first)]+[(g,None,k) for g,k in path]
# build segments
segs=[];prev_w=0;prev_t=first
for g,k in path:
  segs.append((prev_w,g,prev_t,sil[k-1][0])); prev_w=g; prev_t=sil[k-1][1]
segs.append((prev_w,len(words),prev_t,last))
out=[]
for w0,w1,t0,t1 in segs:
  tot=cum[w1]-cum[w0]; 
  for w in range(w0,w1):
    a=t0+(cum[w]-cum[w0])/tot*(t1-t0); b=t0+(cum[w+1]-cum[w0])/tot*(t1-t0)
    out.append({'word':words[w],'start':round(a,2),'end':round(b,2)})
print('rate',round(rate,3),'segments',len(segs),'unused sil',K-len(path))
for w0,w1,t0,t1 in segs: print(f"{t0:6.2f}-{t1:6.2f} {' '.join(words[w0:w1])}")
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','estudio','tools'))
from common import sentences_from_words, write_timeline
write_timeline(os.path.join(proj,'timeline'),out,sentences_from_words(out),'energy-pauses+script')
