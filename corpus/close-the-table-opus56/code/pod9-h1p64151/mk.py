s=open('clq.cpp').read()
i=s.index('int W; typedef'); head=s[:i]
open('cf.cpp','w').write(head+r'''
int W; typedef vector<u> BS; vector<BS> A,El; long long nodes; vector<u> ch; int need[64]; size_t bestd;
void out(){ofstream o("answer.json");vector<vector<int>> B=G;for(u s:ch){vector<int>b;for(int e=0;e<64;e++)if(s>>e&1)b.push_back(e);B.push_back(b);}
 o<<"[";for(size_t i=0;i<B.size();i++){o<<(i?", [":"[");for(int j=0;j<9;j++)o<<(j?", ":"")<<B[i][j];o<<"]";}o<<"]\n";puts("FOUND");fflush(stdout);}
bool dfs(BS a){ nodes++; bestd=max(bestd,ch.size()); if(ch.size()==14){out();return true;}
 for(int e=0;e<64;e++)if(need[e]==0){const u*E=El[e].data();for(int i=0;i<W;i++)a[i]&=~E[i];}
 int be=-1;double bs=1e300;
 for(int e=0;e<64;e++) if(need[e]>0){int c=0;const u*E=El[e].data();for(int i=0;i<W;i++)c+=__builtin_popcountll(a[i]&E[i]); if(c<need[e])return false; double s=1;for(int t=0;t<need[e];t++)s*=double(c-t)/(t+1); if(s<bs)bs=s,be=e;}
 if(be<0)return false; int left=0;for(int i=0;i<W;i++)left+=__builtin_popcountll(a[i]&El[be][i]);
 int nd=need[be]; BS na(W);
 for(int i=0;i<W;i++){ u w=a[i]&El[be][i]; while(w){int b=__builtin_ctzll(w);w&=w-1; if(left--<nd)return false; int c=i*64+b;
   a[i]&=~(1ull<<b); for(int j=0;j<W;j++)na[j]=a[j]&A[c][j];
   u s=K[c]; ch.push_back(s); for(u t=s;t;t&=t-1)need[__builtin_ctzll(t)]--;
   bool r=dfs(na); for(u t=s;t;t&=t-1)need[__builtin_ctzll(t)]++; ch.pop_back(); if(r)return true;}}
 return false;}
int main(int c,char**v){int part=atoi(v[1]);ifstream f("g.txt");int x;G.assign(15,{});for(int i=0;i<15;i++)for(int j=0;j<9;j++){f>>x;G[i].push_back(x);D[x]|=1<<i;d[x]++;}
 vector<u> K0; rec(0,0,0,-1,K0);
 int R=0x7fff&~(1|1<<9|D[50]); vector<int> el;for(int e=0;e<64;e++)if(!(D[e]&~R))el.push_back(e);
 struct Cf{u F;int miss;}; vector<Cf> cf; int n=el.size();
 for(int p=0;p<n;p++)for(int q=p+1;q<n;q++)for(int r=q+1;r<n;r++)for(int s=r+1;s<n;s++){int a=el[p],b=el[q],c=el[r],e=el[s];if(d[a]+d[b]+d[c]+d[e]!=__builtin_popcount(D[a]|D[b]|D[c]|D[e]))continue;int m=R&~(D[a]|D[b]|D[c]|D[e]);
   if(__builtin_popcount(m)>1)continue; cf.push_back({1ull<<a|1ull<<b|1ull<<c|1ull<<e,m?__builtin_ctz(m):-1});}
 stable_sort(cf.begin(),cf.end(),[](const Cf&a,const Cf&b){return a.miss<b.miss;});
 printf("configs %zu\n",cf.size());
 for(size_t q=part;q<cf.size();q+=2){u F=cf[q].F;int ms=cf[q].miss; u full=0;for(int e=0;e<64;e++){need[e]=4-d[e]+(F>>e&1);if(e==50)need[e]=0;if(!need[e])full|=1ull<<e;}
  vector<u> Z; K.clear(); if(ms<0)Z=K0; else rec(0,0,0,ms,Z);
  for(u s:K0)if(!(s&full)&&__builtin_popcountll(s&F)==1)K.push_back(s); int nx=K.size();
  for(u s:Z)if(!(s&full)&&!(s&F))K.push_back(s);
  int N=K.size();W=(N+63)/64;El.assign(64,BS(W));A.assign(N,BS(W));BS a(W);
  for(int i=0;i<N;i++){a[i/64]|=1ull<<(i%64);for(int e=0;e<64;e++)if(K[i]>>e&1)El[e][i/64]|=1ull<<(i%64);
   for(int j=0;j<N;j++)if(i!=j){int p=__builtin_popcountll(K[i]&K[j]);bool ok=(i>=nx&&j>=nx)?(ms<0&&p==0):p==1;if(ok)A[i][j/64]|=1ull<<(j%64);}}
  printf("cfg %zu F=",q);for(int e=0;e<64;e++)if(F>>e&1)printf("%d ",e);printf("miss %d X %d Z %d\n",ms,nx,N-nx);fflush(stdout);
  nodes=0;bestd=0;bool r=dfs(a);printf("  -> %d nodes %lld best %zu\n",r,nodes,bestd);fflush(stdout);if(r)return 0;}
 puts("ALLDONE");}
''')
