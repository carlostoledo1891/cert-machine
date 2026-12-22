#include <bits/stdc++.h>
using namespace std; typedef unsigned long long u64; typedef array<unsigned char,11> Bk;
int T,g[23][11],d[97];vector<Bk> c;long long nodes=0;int best=0,mxd=0;vector<Bk> S;int cap[97],need[97];bool est=false;mt19937 rg;double top=0;
#include "out.h"
struct Gr{int n,W;vector<int> id;vector<u64> adj;vector<u64> by;u64*A(int i){return &adj[(size_t)i*W];}u64*B(int p){return &by[(size_t)p*W];}};
void build(Gr&h,const vector<int>&id,Gr*par,const vector<int>&loc){
  h.n=id.size();h.W=(h.n+63)/64;h.id=id;h.adj.assign((size_t)h.n*h.W,0);h.by.assign(97*(size_t)h.W,0);
  for(int i=0;i<h.n;i++){for(int p:c[id[i]])h.B(p)[i/64]|=1ull<<(i%64);
    if(par){u64*a=par->A(loc[i]);for(int j=0;j<h.n;j++)h.A(i)[j/64]|=(a[loc[j]/64]>>(loc[j]%64)&1)<<(j%64);}
    else {bool in[97]={};for(int p:c[id[i]])in[p]=1;for(int j=0;j<h.n;j++){int k=0;for(int p:c[id[j]])k+=in[p];if(k==1)h.A(i)[j/64]|=1ull<<(j%64);}}}
}
// returns false if infeasible; fills av
bool check(Gr&h,const u64*C,int r,int*av,const Bk*ex){
  int mn[97],df[97];
  for(int p=0;p<97;p++){int k=0;if(cap[p]>0){u64*b=h.B(p);for(int w=0;w<h.W;w++)k+=__builtin_popcountll(C[w]&b[w]);}av[p]=k;mn[p]=min(k,cap[p]);df[p]=max(0,need[p]-mn[p]);if(df[p]>1)return false;}
  auto ok=[&](const auto&B){int s=0,e=0;for(int p:B)s+=mn[p],e+=df[p];return s>=r&&e<=1;};
  for(auto&B:g)if(!ok(B))return false;
  for(auto&B:S)if(!ok(B))return false;
  if(ex&&!ok(*ex))return false;
  return true;
}
void rec(Gr&h,vector<u64> C,double wt){
  nodes++;int r=T-S.size();if((int)S.size()>mxd){mxd=S.size();}
  if(23+(int)S.size()>=best&&!est)out();
  if(r<=0)return;
  int av[97],t[97];int W=h.W;
  vector<u64>D(W);
  if(!check(h,C.data(),r,av,0))return;
  if(r>=3)for(int it=0;it<4;it++){bool ch=false;
    for(int w=0;w<W;w++){u64 z=C[w];while(z){int b=__builtin_ctzll(z);z&=z-1;int v=w*64+b;const Bk&B=c[h.id[v]];u64*a=h.A(v);
      for(int i=0;i<W;i++)D[i]=C[i]&a[i];
      for(int p:B){if(--cap[p]==0){u64*q=h.B(p);for(int i=0;i<W;i++)D[i]&=~q[i];}need[p]--;}
      bool o=check(h,D.data(),r-1,t,&B);
      for(int p:B)cap[p]++,need[p]++;
      if(!o){C[w]&=~(1ull<<b);ch=true;}}}
    if(!ch)break; if(!check(h,C.data(),r,av,0))return;}
  // branch
  int bs=1e9,bp=-1;
  auto see=[&](const auto&B){int s=0;for(int p:B)s+=min(av[p],cap[p]);for(int p:B)if(av[p]){bool must=s-min(av[p],cap[p])<r;int key=(must?0:1000000+(s-r)*1000)+av[p];if(key<bs){bs=key;bp=p;}}};
  for(auto&B:g)see(B);for(auto&B:S)see(B);
  for(int p=0;p<97;p++)if(need[p]>=2&&av[p]<bs){bs=av[p];bp=p;}
  if(bp<0)return;bool must=bs<1000000;
  vector<int> vs;u64*q=h.B(bp);for(int w=0;w<W;w++){u64 z=C[w]&q[w];while(z){int b=__builtin_ctzll(z);z&=z-1;vs.push_back(w*64+b);}}
  shuffle(vs.begin(),vs.end(),rg);
  int depth=S.size(),pick=-1;double w2=1;
  if(est){int tot=vs.size()+!must;pick=rg()%tot;w2=wt*tot;top+=w2;}
  int i0=0;
  for(int v:vs){
    if(!est&&depth==0){printf("top %d/%zu must %d nodes %lld maxd %d t %.0f\n",i0,vs.size(),must,nodes,mxd,clock()/1e6);fflush(stdout);}
    C[v/64]&=~(1ull<<(v%64));
    if(est&&i0!=pick){i0++;continue;}
    i0++;
    u64*a=h.A(v);const Bk B=c[h.id[v]];for(int i=0;i<W;i++)D[i]=C[i]&a[i];
    for(int p:B){if(--cap[p]==0){u64*q=h.B(p);for(int i=0;i<W;i++)D[i]&=~q[i];}need[p]--;}
    S.push_back(B);
    int k=0;for(u64 w:D)k+=__builtin_popcountll(w);
    if(k*2<h.n&&W>2){vector<int> id,loc;for(int w=0;w<W;w++){u64 z=D[w];while(z){int b=__builtin_ctzll(z);z&=z-1;loc.push_back(w*64+b);id.push_back(h.id[w*64+b]);}}
      Gr h2;build(h2,id,&h,loc);vector<u64>F(h2.W);for(int i=0;i<k;i++)F[i/64]|=1ull<<(i%64);if(k||r==1)rec(h2,F,w2);}
    else rec(h,D,w2);
    S.pop_back();for(int p:B)cap[p]++,need[p]++;
    if(est)return;
  }
  if(!must)rec(h,C,w2);
}
int main(int a,char**v){T=14;rg.seed(atoi(v[1]));est=a>2;FILE*f=fopen("given.txt","r");for(auto&r:g)for(int&x:r){if(fscanf(f,"%d",&x)!=1)return 1;d[x]++;}
 f=fopen("cand.bin","rb");Bk t;while(fread(t.data(),1,11,f)==11)c.push_back(t);
 for(int p=0;p<97;p++)cap[p]=max(0,5-d[p]),need[p]=4-d[p];
 vector<int> id(c.size());iota(id.begin(),id.end(),0);Gr h;build(h,id,0,id);u64 e=0;for(u64 w:h.adj)e+=__builtin_popcountll(w);printf("density %f t %f\n",(double)e/h.n/h.n,clock()/1e6);
 vector<u64>C(h.W);for(int i=0;i<h.n;i++)C[i/64]|=1ull<<(i%64);
 if(est){ // filter once then probe
   double tot=0;int N=atoi(v[2]);for(int i=0;i<N;i++){top=0;long long n0=nodes;double t0=clock()/1e6;rec(h,C,1);tot+=top;printf("probe %d est %.3g depth %lld mean %.3g t %.2f\n",i,top,nodes-n0,tot/(i+1),clock()/1e6-t0);fflush(stdout);}
   return 0;}
 rec(h,C,1);printf("done nodes %lld t %f\n",nodes,clock()/1e6);}
