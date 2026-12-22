#include <bits/stdc++.h>
using namespace std; typedef unsigned long long u;
static vector<u> L1[16],L0[16];static u ch[16];static unsigned long long nodes[16];static int r[16][65];
static time_t t0;static double tl;static int cs;static int top,topn;
static bool rec(int k,int nz){ // k chosen
 nodes[k]++;
 if(k==14){return true;}
 auto&A=L1[k];auto&B=L0[k];int*R=r[k];
 if((int)(A.size()+B.size())<14-k)return false;
 u need=0;for(int i=0;i<64;i++)if(R[i])need|=1ull<<i;
 int cnt[65]={0};
 // vertical counters
 u pl[15]={0};
 auto add=[&](u x){for(int j=0;x;j++){u t=pl[j]&x;pl[j]^=x;x=t;}};
 for(u x:A)add(x);for(u x:B)add(x);
 int np=15;while(np&&!pl[np-1])np--;
 int best=1<<30,bi=-1;
 for(int i=0;i<64;i++)if(R[i]){int c=0;for(int j=0;j<np;j++)c|=((pl[j]>>i)&1)<<j;if(c<R[i])return false;if(c-R[i]<best){best=c-R[i];bi=i;}}
 if(R[64]){int c=B.size();if(c<R[64])return false;if(c-R[64]<best){best=c-R[64];bi=64;}}
 vector<pair<u,int>> br;
 if(bi==64){for(u x:B)br.push_back({x,1});}else{for(u x:B)if(x>>bi&1)br.push_back({x,1});for(u x:A)if(x>>bi&1)br.push_back({x,0});}
 int lim=best+1; if(k==0){topn=lim;}
 int*N=r[k+1];
 for(int q=0;q<lim;q++){u c=br[q].first;int t=br[q].second;
  if(k==0){top=q;if(q%4==0){printf("case %d top %d/%d t=%ld nodes",cs,q,lim,(long)(time(0)-t0));for(int j=0;j<14;j++)printf(" %.3g",(double)nodes[j]);puts("");fflush(stdout);}}
  memcpy(N,R,sizeof r[0]);u z=0;for(u x=c;x;x&=x-1){int i=__builtin_ctzll(x);if(--N[i]==0)z|=1ull<<i;}
  if(t)N[64]--;
  auto&A2=L1[k+1];auto&B2=L0[k+1];A2.resize(A.size());B2.resize(B.size());
  size_t n=0;u*o=A2.data();for(u x:A){o[n]=x;n+=(!(x&z))&(__builtin_popcountll(x&c)==1);}A2.resize(n);
  n=0;if(N[64]){int w=t?0:1;o=B2.data();for(u x:B){o[n]=x;n+=(!(x&z))&(__builtin_popcountll(x&c)==w);}}B2.resize(n);
  ch[k]=c;if(rec(k+1,0))return true;
  // delete c
  auto&D=t?B:A;auto it=find(D.begin(),D.end(),c);*it=D.back();D.pop_back();
 }
 return false;}
int main(int ac,char**av){int m=atoi(av[1]),md=atoi(av[2]);ifstream f("cases.txt");string s;int i=0;t0=time(0);
 while(getline(f,s)){cs=i++;if(cs%md!=m)continue;istringstream q(s);for(int j=0;j<65;j++)q>>r[0][j];int a,b;q>>a>>b;L1[0].resize(a);L0[0].resize(b);for(u&x:L1[0])q>>x;for(u&x:L0[0])q>>x;
  mt19937_64 g(cs+1);shuffle(L1[0].begin(),L1[0].end(),g);shuffle(L0[0].begin(),L0[0].end(),g);
  memset(nodes,0,sizeof nodes);
  if(rec(0,0)){ofstream o("sol.txt");for(int j=0;j<14;j++)o<<ch[j]<<"\n";o.close();printf("SOLVED case %d\n",cs);return 0;}
  printf("case %d exhausted t=%ld\n",cs,(long)(time(0)-t0));fflush(stdout);}
}
