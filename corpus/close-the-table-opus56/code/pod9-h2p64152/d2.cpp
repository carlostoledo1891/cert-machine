#include <bits/stdc++.h>
using namespace std; typedef unsigned long long u;
static u LA[16][16384],LB[16][16384];static int nA[16],nB[16];static u ch[16];static unsigned long long nodes[16];static u m[16][6];static int r0[16];
static time_t t0;static int cs;
static bool rec(int k){
 nodes[k]++; if(k==14)return true;
 u*A=LA[k],*B=LB[k];int a=nA[k],b=nB[k];u*R=m[k];
 if(b<r0[k]||a+b<14-k)return false;
 u pl[15]={0};int np=0;
 auto add=[&](u x){int j=0;for(;x;j++){u t=pl[j]&x;pl[j]^=x;x=t;}if(j>np)np=j;};
 for(int i=0;i<a;i++)add(A[i]);for(int i=0;i<b;i++)add(B[i]);
 u any=0;for(int j=0;j<np;j++)any|=pl[j];
 u need=0;for(int v=1;v<6;v++)need|=R[v];
 if(need&~any)return false;
 int best=1<<30,bi=-1;
 for(int v=5;v>=1;v--)if(R[v]){u M=R[v];int c=0;for(int j=np-1;j>=0;j--){u t=M&~pl[j];if(t)M=t;else c|=1<<j;}
  if(c<v)return false;if(c-v<best){best=c-v;bi=__builtin_ctzll(M);}}
 if(r0[k]&&b-r0[k]<best){best=b-r0[k];bi=64;}
 int lim=best+1;u bit=bi==64?0:1ull<<bi;
 int ia=0,ib=0;
 for(int q=0;q<lim;q++){u c;int t;
  // find next; swap-remove
  if(bi==64){c=B[0];t=1;B[0]=B[--b];}
  else{while(ib<b&&!(B[ib]&bit))ib++;if(ib<b){c=B[ib];t=1;B[ib]=B[--b];}
   else{while(!(A[ia]&bit))ia++;c=A[ia];t=0;A[ia]=A[--a];}}
  if(k==0&&q%16==0){printf("case %d top %d/%d t=%ld nodes",cs,q,lim,(long)(time(0)-t0));for(int j=0;j<14;j++)printf(" %.3g",(double)nodes[j]);puts("");fflush(stdout);}
  u*N=m[k+1];u z=R[1]&c;for(int v=1;v<6;v++)N[v]=(R[v]&~c)|(v<5?R[v+1]&c:0);
  int rr=r0[k+1]=r0[k]-t;
  int n=0;u*o=LA[k+1];for(int i=0;i<a;i++){u x=A[i];o[n]=x;n+=(!(x&z))&(__builtin_popcountll(x&c)==1);}nA[k+1]=n;
  n=0;if(rr){int w=t?0:1;o=LB[k+1];for(int i=0;i<b;i++){u x=B[i];o[n]=x;n+=(!(x&z))&(__builtin_popcountll(x&c)==w);}}nB[k+1]=n;
  ch[k]=c;if(rec(k+1))return true;
 }
 return false;}
int main(int ac,char**av){ifstream f(av[1]);string s;int i=0;t0=time(0);set<int> want;for(int j=2;j<ac;j++)want.insert(atoi(av[j]));
 while(getline(f,s)){cs=i++;if(!want.count(cs))continue;istringstream q(s);memset(m,0,sizeof m);int x;for(int j=0;j<64;j++){q>>x;if(x)m[0][x]|=1ull<<j;}q>>r0[0]>>nA[0]>>nB[0];for(int j=0;j<nA[0];j++)q>>LA[0][j];for(int j=0;j<nB[0];j++)q>>LB[0][j];
  mt19937_64 g(cs+1);shuffle(LA[0],LA[0]+nA[0],g);shuffle(LB[0],LB[0]+nB[0],g);
  memset(nodes,0,sizeof nodes);
  if(rec(0)){ofstream o("sol.txt");for(int j=0;j<14;j++)o<<ch[j]<<"\n";o.close();printf("SOLVED case %d t=%ld\n",cs,(long)(time(0)-t0));return 0;}
  printf("case %d exhausted t=%ld nodes",cs,(long)(time(0)-t0));for(int j=0;j<14;j++)printf(" %.3g",(double)nodes[j]);puts("");fflush(stdout);}
}
