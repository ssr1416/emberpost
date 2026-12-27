"""Offline original sound design. The snow loop wraps the tail of each note."""
import math as m, random, struct, wave
r=22050
rand=random.Random(482)
def save(k,arr):
    gain=min(1,27000/max(abs(n) for n in arr))
    with wave.open('design/'+k+'.wav','wb') as w:
        w.setparams((1,2,r,0,'NONE',''))
        w.writeframes(struct.pack('<%dh'%len(arr),*(int(n*gain) for n in arr)))
def key(arr,n,start,level,sustain,soft=True):
    hz=440*2**((n-69)/12)
    for j in range(int(4.4*sustain*r)):
        t=j/r
        a=m.tau*t*hz
        wave1=m.sin(a)+.24*m.sin(a*2.002)*m.exp(-t*4)+.108*m.sin(a*3.009)*m.exp(-t*9)
        if soft:wave1=.78*wave1+.22*m.sin(a*1.002)
        arr[(round(start*r)+j)%len(arr)]+=level*min(1,t*(60 if soft else 290))*m.exp(-t/sustain)*wave1
arr=[0.]*(48*r)
# Twelve four-second bars, quiet alternating bass and a short answering phrase.
bars=[
 (50,57,[(.32,66),(1.15,69),(1.78,71),(2.96,69)]),
 (43,50,[(.05,62),(2.12,66)]),
 (47,54,[(.64,64),(1.16,62),(2.25,59)]),
 (45,52,[(.02,57),(2.02,61),(3.52,64)]),
 (50,57,[(.01,66),(.71,69),(1.59,74),(2.84,73)]),
 (43,50,[(.04,71),(2.1,67),(2.93,66)]),
 (40,47,[(.07,64),(1.58,59),(2.81,62)]),
 (45,52,[(.29,61)]),
 (47,54,[(.5,62),(1.05,66),(2.48,69),(3.45,66)]),
 (43,50,[(.25,67),(1.4,62),(2.26,59)]),
 (45,52,[(.04,57),(1.98,64),(2.6,61)]),
 (38,45,[(.06,62),(1.42,57)])]
for i,(n,b,melody) in enumerate(bars):
    key(arr,n,4*i,3200,1.15)
    key(arr,b,4*i+.82,1800,.93)
    for pos,note in melody:key(arr,note,4*i+pos,rand.uniform(4200,6500),rand.uniform(.46,.77))
low=high=0
for j in range(len(arr)):
    white=rand.uniform(-1,1)
    low+=.018*(white-low)
    high+=.18*(white-high)
    arr[j]+=(high-low)*(950+590*m.sin(m.tau*j/(r*12)))*min(1,j/r,(len(arr)-j)/r)
save('snow',arr)
for k,ns,d in [('pop',[74,81],.068),('good',[62,69,78],.125),('cold',[64,59],.17),('tap',[69],.058)]:
    arr=[0.]*(int((len(ns)+3)*d*r))
    for i,n in enumerate(ns):key(arr,n,i*d,4000 if k=='tap' else 7300,d*.58,False)
    save(k,arr)
# Wooden handle and the felt base of the date stamp
arr=[]
for i in range(int(.36*r)):
    t=i/r
    v=0
    for a,n,l in [(t,144,14000),(t-.077,242,6600)]:
        if a>=0:v+=l*(m.sin(m.tau*a*n)*m.exp(-a*55)+rand.uniform(-1,1)*m.exp(-a*97)) 
    arr.append(v)
save('stamp',arr)
