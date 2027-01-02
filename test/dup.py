"""找各款遊戲之間重複的程式：同樣的文字（空白不算）連續 N 個字以上、出現在兩款以上。
python3 test/dup.py [最短字數=110] [列幾筆=40]"""
import glob,re,sys,collections
N=int(sys.argv[1]) if len(sys.argv)>1 else 110;TOP=int(sys.argv[2]) if len(sys.argv)>2 else 40
F={}
for f in sorted(glob.glob(__file__.rsplit('/',2)[0]+'/games/*/*.js') or glob.glob('games/*/*.js')):
  F['/'.join(f.split('/')[-2:])]=re.sub(r'\s+',' ',re.sub(r'/\*.*?\*/|//[^\n]*','',open(f).read(),flags=re.S))
ix=collections.defaultdict(list);K=40
for f,s in F.items():
  for i in range(0,len(s)-K): ix[s[i:i+K]].append((f,i))
seen=collections.defaultdict(set);out=[]
names=list(F)
for f in names:
  s=F[f];i=0
  while i<len(s)-K:
    best=0;who=None
    for g,j in ix[s[i:i+K]]:
      if g.split('/')[0]==f.split('/')[0]: continue
      n=K;t=F[g]
      while i+n<len(s) and j+n<len(t) and s[i+n]==t[j+n]: n+=1
      if n>best: best=n;who=g
    if best>=N: out.append((best,f,s[i:i+best]));i+=best
    else: i+=1
G=collections.defaultdict(lambda:[0,set(),''])
for n,f,t in out:
  k=t[:60]
  q=G[k];q[0]=max(q[0],n);q[1].add(f);q[2]=t if len(t)>=len(q[2]) else q[2]
L=sorted(G.values(),key=lambda q:-q[0]*len(q[1]))
print('重複總字數',sum(n for n,_,_ in out),'／',sum(map(len,F.values())))
for n,fs,t in L[:TOP]: print(f'--- {n} 字 ×{len(fs)}',' '.join(sorted(fs)));print('   ',t[:230])
