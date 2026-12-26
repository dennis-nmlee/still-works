"""OfflineAudioContext bench runs. Compare five same-gesture matched and varied takes.
Distances use 10 ms Hann spectra grouped in seven bands, 13 ms envelope smoothing.
Diagnostic windows are the actual event times where the motion model differs.
The phone estimate is a mono 300 Hz to 7.5 kHz filter, not a device or hearing test.
"""
from pathlib import Path
import numpy as np
import scipy.signal as sg
from scipy.ndimage import gaussian_filter1d
from scipy.spatial.distance import cdist
import json,csv,sys
root=Path(__file__).resolve().parent/sys.argv[1]
def db(x):return 20*np.log10(np.maximum(x,1.e-8))
def rms(x,axis=None):return np.sqrt((x*x).mean(axis=axis))
def frames(x,w):
 return x[...,:x.shape[-1]//w*w].reshape(*x.shape[:-1],-1,w)
def spect(x,hz):
 z=frames(x,hz//100)
 spec=abs(np.fft.rfft(z*np.hanning(z.shape[-1]),axis=-1))**2
 bands=[1,4,8,15,29,51,80,min(120,spec.shape[-1])]
 e=np.stack([spec[...,a:b].sum(axis=-1)**.5 for a,b in zip(bands,bands[1:])],axis=-1)
 return gaussian_filter1d(e,1.30,axis=-2)
def score(f):
 m,n=f.shape[:2]
 f=f.reshape(m,n,-1)
 normalized=f/np.maximum(np.linalg.norm(f,axis=-1,keepdims=True),1e-10)
 a,b=normalized
 d=cdist(a,b);pairs=np.triu_indices(n,k=1)
 w=np.r_[cdist(a,a)[pairs],cdist(b,b)[pairs]]
 bw=d[~np.eye(n,dtype=bool)].reshape(-1)
 scale=max(.001,np.median(w))
 main=np.median(bw)/scale
 paired=np.median(np.diag(d))/scale
 cmp=(bw[:,None]>w[None,:]).mean()
 # 1-nearest-centroid, avoiding the paired variation in the reference.
 correct=0
 for j in range(n):
  keep=np.arange(n)!=j
  centers=normalized[:,keep].mean(axis=1)
  dist=cdist(normalized[:,j],centers)
  correct+=int(dist[0,0]<dist[0,1])+int(dist[1,1]<dist[1,0])
 return [float(z) for z in (main,paired,cmp,correct/(2*n))]
def analyze(path):
 m=json.load(open(path));hz=m['hz'];id=m['id'];reps=m['reps'];length=m['length'];t=m['times'];w=round((length+.7)*hz)
 good,bad=[m['events'][k] for k in ('good','bad')]
 diff=[r for r in good+bad if r not in bad or r not in good]
 if not diff: print('Identical events',id)
 clips=[]
 for kind in ('good','bad'):
  pcm=np.fromfile(root/f'{id}-{kind}.s16',dtype='<i2').reshape(-1,2).astype(float)/32768.
  clips.append(np.stack([pcm[round(z*hz):round(z*hz)+w] for z in t]))
 x=np.stack(clips)
 # time-locked analysis; use one root-mean-square normalization per full run
 mono=x.mean(axis=-1)
 levels=db(rms(mono,axis=-1))
 stereo=db(rms(x,axis=(-2,-1)))
 ph=sg.sosfilt(sg.butter(3,[300,7500],btype='bandpass',fs=hz,output='sos'),mono,axis=-1)
 p=spect(ph,hz);s=spect(mono,hz)
 use=np.zeros(s.shape[2],bool)
 for stamp,*rest in diff: use[max(0,int(stamp*100)-3):min(int(stamp*100)+13,len(use))]=True
 if not use.any():use[:]=True
 # Diagnostic signal above the within-take variability floor.
 pb=p/(np.linalg.norm(p,axis=(2,3))[:,:,None,None]+1.e-9)
 scattered=(pb-pb.mean(axis=1,keepdims=True))**2
 D=rms(pb[0].mean(axis=0)-pb[1].mean(axis=0),axis=1)
 V=np.sqrt(2*scattered.mean(axis=(0,1,3)))
 Rel=db(D/(V+.07*np.median(V[use])+1.e-9))
 compare=np.argmax(np.where(use,D,0))
 peak=rms(frames(mono[0]-mono[1],hz//25),axis=-1)
 target=db(np.median(peak,axis=0))
 # How much of the gesture clears a modest signal threshold?
 # Compare every combination of a good pair against each *other* faulty
 # take, following the earlier three-run heuristic without sharing takes.
 f=s.reshape(2,reps,-1)
 f=f/np.maximum(1.e-8,np.linalg.norm(f,axis=-1,keepdims=True))
 gt=cdist(f[0],f[0]);d=cdist(f[0],f[1])
 triplets=[(d[i,k]+d[j,k])/(2*max(.001,gt[i,j])) for i in range(reps)
           for j in range(i+1,reps) for k in range(reps) if k not in (i,j)]
 if not triplets:raise ValueError("Need at least three takes per condition")
 body=frames(mono[...,round(.06*hz):round(length*hz)],hz//50)
 coverage=(db(rms(body,axis=-1))>-61).mean()
 tail=db(np.abs(mono[...,-int(.075*hz):]).max())
 one=dict(id=id,key=m['key'],takes=reps,peak=db(m['peak']),mid=db(rms(mono)),monoLoss=(levels-stereo).min(),maxMatchedDelta=abs(levels[0]-levels[1]).max(),tail=tail,coverage=coverage,
  tripletMin=min(triplets),tripletMedian=np.median(triplets),tripletsBelow115=sum(x<1.15 for x in triplets),tripletCount=len(triplets),diffEvents=len(diff),diagMs=use.sum()*10,bestTime=compare*.01,bandMargin=Rel[compare],cuePeak=target.max(),cueTime=target.argmax()*.04)
 for label,F in [('all',s),('windows',s[:,:,use,:]),('band',p[:,:,use,:])]:
  full,match,auc,acc=score(F)
  for k,x in zip(('Contrast','Matched','Separation','Vote'),(full,match,auc,acc)): one[label+k]=x
 return {k:round(float(x),3) if type(x) not in (str,int) else x for k,x in one.items()}
results=[]
for f in sorted(root.glob('[0-9]*.json'),key=lambda p:int(p.stem)):
 results.append(analyze(f))
with open(root/'scores.csv','w') as out:
 w=csv.DictWriter(out,fieldnames=list(results[0]));w.writeheader();w.writerows(results)
fmt='%2s %7s %6s %7s %6s %6s %6s %6s %6s %6s %6s %6s %6s'
print(fmt%('id','glob','win','match','band','sep','vote','peak','cover','levelD','cue','T(s)','margin'))
for row in results:
 print(fmt%tuple(row[k] for k in ('id','allContrast','windowsContrast','windowsMatched','bandContrast','bandSeparation','bandVote','peak','coverage','maxMatchedDelta','cuePeak','cueTime','bandMargin')))
print("Triplet median <1.15 at", [(r['id'],r['tripletMedian']) for r in results if r['tripletMedian']<1.15], "Below 1.15",sum(r['tripletsBelow115'] for r in results),"of",sum(r['tripletCount'] for r in results))
print('Runs',sum(2*r['takes'] for r in results),'Median global contrast',np.median([r['allContrast'] for r in results]),'Matched peak dBFS',max(r['peak'] for r in results),'Min mono dB loss',min(r['monoLoss'] for r in results),'Max 40ms average cue level',max(r['cuePeak'] for r in results),'max tail dB',max(r['tail'] for r in results))
