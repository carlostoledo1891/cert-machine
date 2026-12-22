#include <bits/stdc++.h>
using namespace std; typedef unsigned long long u64;
int T,W,n;vector<array<unsigned char,11>> c;vector<vector<u64>> adj,by;int g[23][11],d[97];
long long nodes=0;int best=0;int cap[97];vector<int> S;long long sols=0;
bool okinter(array<unsigned char,11>&a,const array<unsigned char,11>&b){int k=0;for(int x:a)for(int y:b)k+=x==y;return k==1;}
void out(){ // try to complete to 15
  vector<array<int,11>> F;for(auto&r:g){array<int,11>a;copy(r,r+11,a.begin());F.push_back(a);}
  for(int v:S){array<int,11>a;for(int i=0;i<11;i++)a[i]=c[v][i];F.push_back(a);}
  if((int)F.size()<38){ // greedy exact: independent set of 11 points not co-covered
    static bool co[97][97];memset(co,0,sizeof co);for(auto&a:F)for(int x:a)for(int y:a)co[x][y]=1;
    vector<int> R;function<bool(vector<int>)> f=[&](vector<int> P){if(R.size()==11)return true;while(R.size()+P.size()>=11){int x=P.back();P.pop_back();vector<int>Q;for(int y:P)if(!co[x][y])Q.push_back(y);R.push_back(x);if(f(Q))return true;R.pop_back();}return false;};
    vector<int>P(97);iota(P.begin(),P.end(),0);
    if(f(P)){array<int,11>a;for(int i=0;i<11;i++)a[i]=R[i];F.push_back(a);}
  }
  if((int)F.size()>best){best=F.size();FILE*o=fopen("answer.tmp","w");fprintf(o,"[");for(size_t i=0;i<F.size();i++){fprintf(o,i?",[":"[");for(int j=0;j<11;j++)fprintf(o,j?",%d":"%d",F[i][j]);fprintf(o,"]");}fprintf(o,"]\n");fclose(o);rename("answer.tmp","answer.json");printf("best %d nodes %lld\n",best,nodes);fflush(stdout);if(best>=38)exit(0);}
}
int mxd=0;
void rec(vector<u64>&C){
  nodes++; if((nodes&0xfffff)==0){printf("nodes %lld maxdepth %d S:",nodes,mxd);for(int v:S)printf(" %d",v);puts("");fflush(stdout);}
  if((int)S.size()>mxd){mxd=S.size();out();}
  int r=T-S.size(); if(r<=0){out();sols++;return;}
  int av[97],mn[97];
  for(int p=0;p<97;p++){int k=0;if(cap[p]>0){for(int w=0;w<W;w++)k+=__builtin_popcountll(C[w]&by[p][w]);}av[p]=k;mn[p]=min(k,cap[p]);}
  int bs=1e9,bp=-1;
  auto chk=[&](auto&B,int slack){int s=0;for(int p:B)s+=mn[p];s-=r-slack;if(s<0)return false;
    // choose point whose loss is most constrained
    for(int p:B)if(av[p]){int rest=s-mn[p];int key=(rest<0?0:1000000+rest*1000)+av[p];if(key<bs){bs=key;bp=p;}}
    return true;};
  for(auto&B:g)if(!chk(B,0))return;
  for(int v:S)if(!chk(c[v],0))return;
  if(bp<0)return;
  bool must=bs<1000000;vector<u64>D(W);
  for(int w=0;w<W;w++){u64 z=C[w]&by[bp][w];while(z){int b=__builtin_ctzll(z);z&=z-1;int v=w*64+b;
    C[w]&=~(1ull<<b);for(int i=0;i<W;i++)D[i]=C[i]&adj[v][i];
    vector<int> dead;for(int p:c[v])if(--cap[p]==0)for(int i=0;i<W;i++)D[i]&=~by[p][i];
    S.push_back(v);rec(D);S.pop_back();for(int p:c[v])cap[p]++;}}
  if(!must)rec(C);
}
int main(int a,char**v){T=atoi(v[1]);FILE*f=fopen("given.txt","r");for(auto&r:g)for(int&x:r){if(fscanf(f,"%d",&x)!=1)return 1;d[x]++;}
 f=fopen("cand.bin","rb");array<unsigned char,11>t;while(fread(t.data(),1,11,f)==11)c.push_back(t);n=c.size();
 mt19937 rg(atoi(v[2]));shuffle(c.begin(),c.end(),rg);W=(n+63)/64;adj.assign(n,vector<u64>(W));by.assign(97,vector<u64>(W));long long e=0;
 for(int i=0;i<n;i++){for(int p:c[i])by[p][i/64]|=1ull<<(i%64);for(int j=0;j<i;j++)if(okinter(c[i],c[j])){e++;adj[i][j/64]|=1ull<<(j%64);adj[j][i/64]|=1ull<<(i%64);}}
 printf("n %d density %f\n",n,2.0*e/n/n);
 for(int p=0;p<97;p++){int k=0;for(u64 w:by[p])k+=__builtin_popcountll(w);printf("%d:%d/%d ",p,d[p],k);cap[p]=max(0,5-d[p]);}puts("");fflush(stdout);
 vector<u64>C(W);for(int i=0;i<n;i++)C[i/64]|=1ull<<(i%64);rec(C);printf("done nodes %lld sols %lld\n",nodes,sols);}
