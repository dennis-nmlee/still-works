"""Run 'OPENBLAS_NUM_THREADS=1 python3 audio12-stats.py measured' after render.cjs. Stats use post-mix audio, no microphone."""
from pathlib import Path
import csv, json, sys, itertools
import numpy as np
from scipy.signal import find_peaks,correlate
from scipy.ndimage import gaussian_filter1d
ROOT=Path(__file__).resolve().parent
hz=32000
def db(x):
 return 20*np.log10(np.maximum(1e-8,x))
def rms(x,axis=None):
 return np.sqrt(np.mean(x*x,axis=axis))
def blocks(x,ms):
 size=round(ms*hz/1000);return x[:len(x)//size*size].reshape(-1,size)
def corr(x,y):
 return np.mean(x*y)/max(1e-12,rms(x)*rms(y))
def part(x,a,b):
 return x[round(a*hz):round(b*hz)]
def features(x):
 # Coarse 10ms × ten subband envelopes. Compute magnitude spectra on overlapping frames.
 signal=np.pad(x,(0,640))
 y=np.lib.stride_tricks.sliding_window_view(signal,640)[::320]*np.hanning(640)[None,:]
 p=np.abs(np.fft.rfft(y,axis=1))**2
 bins=[2,6,12,20,30,42,59,80,115,160,230]
 bands=np.stack([db(np.sqrt(np.mean(p[:,i:j],axis=1))) for i,j in zip(bins,bins[1:])],axis=1)
 bands=gaussian_filter1d(bands,sigma=2.,axis=0)
 return bands,p
def snip(f):
 # Compare a 1.60 s excerpt from each pass, allowing starts to shift within
 # +/- 240 ms and lengths to vary by +/- 15%. Voids at edges are omitted.
 n=160
 t=(np.arange(n)-n/2)
 ix=np.round(t[None,None,:]*np.arange(.85,1.151,.025)[:,None,None]+np.arange(-24,25,3)[None,:,None]+len(f)/2).astype(int)
 y=f[ix,:,:] if f.ndim==3 else f[ix]
 y=y-y.mean(axis=2,keepdims=True)
 y=y/np.maximum(2,np.sqrt((y*y).mean(axis=2,keepdims=True)))
 y=y.reshape(-1,n*y.shape[-1])
 return y/np.maximum(1e-9,np.sqrt((y*y).sum(axis=1,keepdims=True)))
def stat(x,l,r):
 env=db(rms(blocks(x,10),1))
 peak=db(np.max(np.abs(x)));level=db(rms(x))
 first=np.flatnonzero(abs(x)>.0001)
 p=np.abs(np.fft.rfft(blocks(x,20)*np.hanning(640)[None,:]))**2
 spectral=db(np.sqrt(p[:,70:].sum()/max(1e-12,p.sum())))
 highratio=db(np.sqrt(p[:,40:100].sum()/max(1e-12,p.sum())))
 cent=np.sum(p*np.arange(p.shape[1])*50)/max(1e-12,p.sum())
 mono=db(rms(x)/np.sqrt((rms(l)**2+rms(r)**2)*.5+1e-12))
 sen=db(rms(blocks(l,10),1))-db(rms(blocks(r,10),1))
 sen=sen[env>max(-80,level-20)]
 # Percent of energy in the loudest 10 ms window. Also measure the
 # 10–90 % rise of the strongest peak above its local bed (last 35 ms).
 ms=gaussian_filter1d(rms(blocks(x,1),1),1)
 ip=np.argmax(ms)
 edge=ms[max(0,ip-35):ip+1]
 e=np.maximum(0,edge-edge.min())
 low=np.flatnonzero(e<e[-1]*.1)
 high=np.flatnonzero(e<e[-1]*.9)
 rise=(high[-1] if len(high) else 0)-(low[-1] if len(low) else 0)
 energies=rms(blocks(x,10),1)**2
 concentration=100*energies.max()/max(1e-8,energies.sum())
 return dict(level=level,peak=peak,crest=peak-level,first=1000*first[0]/hz if len(first) else -1,
  hot10=np.max(env),coverage=(env>-56).mean()*100,
  rise=rise,energy10=concentration,above35=spectral,edge=highratio,cent=cent,
  sideLo=np.percentile(sen,5) if len(sen) else 0,sideHi=np.percentile(sen,95) if len(sen) else 0,
  width=db(rms((l-r)/2)/max(1e-9,rms(x))),mono=mono)
def process(version):
 folder=ROOT/version
 rows=[];chunks=[];samples=[];summary=[];flags=[]
 for n in range(1,21):
  f=folder/f'{n}.json'
  if not f.is_file():continue
  info=json.loads(f.read_text())
  dat=np.fromfile(folder/f'{n}.s16','<i2').astype(float).reshape(-1,2)/32768
  if info['invalid'] or info['peak']>.995:flags.append((n,'clip/NaN',info['peak']))
  mono=dat.mean(axis=1)
  segments={}
  for key,m in info['segments'].items():
   if key=='hold':continue
   a=m['start'];b=a+m['len']
   end=b+(.30 if key.startswith('probe') else .45)
   x=part(mono,a,end)
   row={'id':n,'key':key,**stat(x,*part(dat,a,end).T)}
   if row['level'] < -75:flags.append((n,key,'silent'))
   if row['mono'] < -3:flags.append((n,key,'mono loss',row['mono']))
   if max(abs(row['sideLo']),abs(row['sideHi']))>12:flags.append((n,key,'broad pan'))
   rows.append(row)
   segments[key]=x
  a=info['segments']['brush'];b=a['start'];d=a['len']
  brush=part(mono,b,b+d)
  feats,_=features(brush)
  envelope=db(rms(blocks(brush,10),axis=1))
  smooth=gaussian_filter1d(envelope,4)
  cleanPeaks=len(find_peaks(smooth,distance=15,prominence=5)[0])
  trace=[]
  for k in range(3):
   aa=b+d*k/3
   bb=aa+d/3
   sl=part(mono,aa,bb)
   chunks.append((n,k,snip(features(sl)[0])))
   l,r=part(dat,aa,bb).T
   balance=db(rms(blocks(l,20),1))-db(rms(blocks(r,20),1))
   trace.append((balance[:30].mean()-balance[-30:].mean())*(1 if k!=1 else -1))
  # Gestures sweep L→R, R→L and L→R.
  cleanDelta=min(trace)
  sample=part(mono,b+.25,b+d-.25)
  hold=db(abs(part(mono,49.74,49.91)).max());tail=db(abs(part(mono,50.88,51)).max())
  if hold>-65 or tail>-65:flags.append((n,'tail',hold,tail))
  if n!=16 and cleanDelta<-.05:flags.append((n,'pan contrary to brush',cleanDelta))
  reps={}
  for key,key2 in [('brush','again'),('fit','refit'),('run','replay'),('run','bad')]:
   x,y=segments[key],segments[key2];z=corr(x,y)
   if z>.998:flags.append((n,key,key2,'identical',z))
   reps[key2]=z
   ea=db(rms(blocks(x,10),1));eb=db(rms(blocks(y,10),1))
   reps[key2+'Env']=corr(ea-ea.mean(),eb-eb.mean())
  # Compare fault differences to the ordinary variation of two restored runs.
  pair=[]
  for k in ['run','replay','bad']:
   x=segments[k]
   amp=np.abs(np.fft.rfft(blocks(x,10)*np.hanning(320),axis=1))**2
   ranges=[1,4,8,15,29,51,80,120]
   feat=np.array([np.sqrt(amp[:,lo:hi].sum(axis=1)) for lo,hi in zip(ranges,ranges[1:])])
   feat=gaussian_filter1d(feat,1.3,axis=1)
   pair.append(feat/np.maximum(1e-9,np.linalg.norm(feat)))
  a1,a2,b=pair
  reps['variation']=np.linalg.norm(a1-a2)
  reps['diagnostic']=.5*(np.linalg.norm(a1-b)+np.linalg.norm(a2-b))
  reps['cueRatio']=reps['diagnostic']/max(.001,reps['variation'])
  if reps['cueRatio']<1.15:flags.append((n,'check fault difference',round(float(reps['cueRatio']),2)))
  if 'slow' in segments:
   # A wrapped one-shot can repeat itself before the slow gesture ends.
   sl=segments['slow'];center=len(sl)//2
   lag=correlate(sl,sl,mode='same',method='fft')[center:]
   reps['cycle']=np.max(np.abs(lag[hz*4:]))/max(1e-9,lag[0])
   reps['slowLevel']=db(rms(sl))
   reps['slowMin100']=min(db(rms(blocks(sl[int(.4*hz):-int(.8*hz)],100),1)))
   split=[db(rms(segments['split'+str(i)])) for i in range(3)]
   reps['splitRange']=np.ptp(split)
   if reps['cycle']>.25:flags.append((n,'loop',reps['cycle']))
   if reps['splitRange']>9:flags.append((n,'uneven regrip',reps['splitRange']))
  summary.append(dict(id=n,peak=db(info['peak']),min10=min(envelope[8:-8]),min100=min(db(rms(blocks(sample,100),1))),cleanPeaks=cleanPeaks,cleanPan=cleanDelta,hold=hold,tail=tail,**reps))
 # The same rhythm heard on another machine even if the sample is resampled and clipped.
 snippets=np.stack([s[len(s)//2] for n,k,s in chunks])
 matches={}
 for n,k,y in chunks:
  score=(snippets@y.T).max(axis=1)
  for ix,(other,j,_) in enumerate(chunks):
   if n==other:continue
   p=tuple(sorted((n,other)))
   if p not in matches or matches[p]['r']<score[ix]:matches[p]=dict(id=n,part=k+1,other=other,section=j+1,r=score[ix])
 ranking=sorted(matches.values(),key=lambda x:-x['r'])
 for name,data in [('rows',rows),('summary',summary),('matches',ranking)]:
  if not data:continue
  with open(folder/f'{name}.csv','w') as f:
   w=csv.DictWriter(f,fieldnames=data[0].keys())
   w.writeheader();w.writerows(data)
 def med(aa,field):return np.median([r[field] for r in aa])
 print(version,'N=',len(summary),'Flags',flags)
 for key in ['brush','fit','run','probe','bad','slow','split']:
  items=[r for r in rows if r['key'].startswith(key)]
  if not items:continue
  print(key+' (median)',','.join('%s:%.2f'%(k,med(items,k)) for k in ['level','peak','crest','hot10','coverage','above35','edge','cent','first','sideHi','sideLo','mono']))
 print('Global peak',max(x['peak'] for x in summary),'max held peak',max(x['hold'] for x in summary),'max tail',max(x['tail'] for x in summary))
 print('Median',','.join('%s:%.2f'%(k,med(summary,k)) for k in ['min100','cleanPeaks','cleanPan','again','againEnv','refit','replay','bad','badEnv','cycle','slowLevel','slowMin100','splitRange'] if k in summary[0]))
 print('Cross-job matching brush gestures',sum(1 for r in ranking if r['r']>.70), 'of',len(ranking))
 print('Most similar',[(r['id'],r['part'],r['other'],r['section'],round(float(r['r']),2)) for r in ranking[:8]])
for version in sys.argv[1:]:process(version)
