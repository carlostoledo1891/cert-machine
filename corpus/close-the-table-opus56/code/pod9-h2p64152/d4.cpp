#include <bits/stdc++.h>
#include "d3head.h"
using namespace std; typedef unsigned long long u;
static u LA[16][16400],LB[16][16400];static int nA[16],nB[16];static u ch[16];static unsigned long long nodes[16];static u m[16][6];static int r0[16];
static time_t t0;static int cs;
static int ACL=3;static double kept[16],tot[16];
static inline int supp(const u*A,int a,u c,int w,u z,u*or_,u*two){__m512i C=_mm512_set1_epi64(c),W=_mm512_set1_epi64(w),Z=_mm512_set1_epi64(z),O=_mm512_setzero_si512(),T=O;int n=0;
 for(int i=0;i<a;i+=8){__mmask8 k=a-i>=8?0xff:(1<<(a-i))-1;__m512i x=_mm512_maskz_loadu_epi64(k,A+i);k=_mm512_mask_testn_epi64_mask(k,x,Z);k=_mm512_mask_cmpeq_epi64_mask(k,_mm512_popcnt_epi64(_mm512_and_si512(x,C)),W);n+=__builtin_popcount(k);T=_mm512_mask_or_epi64(T,k,T,_mm512_and_si512(O,x));O=_mm512_mask_or_epi64(O,k,O,x);}
 u o[8],t[8];_mm512_storeu_si512(o,O);_mm512_storeu_si512(t,T);for(int i=0;i<8;i++){*two|=t[i]|(*or_&o[i]);*or_|=o[i];}return n;}
static void ac(int k){u*A=LA[k],*B=LB[k];int&a=nA[k],&b=nB[k];u*R=m[k];tot[k]+=a+b;bool chg=true;int it=0;
 while(chg&&it++<3){chg=false;for(int s=0;s<2;s++){u*L=s?B:A;int&n=s?b:a;int o=0;int n0=n;for(int i=0;i<n0;i++){u c=L[i];u z=R[1]&c;u N1=0,N2=0;for(int v=1;v<6;v++){u q=(R[v]&~c)|(v<5?R[v+1]&c:0);N1|=q;if(v>1)N2|=q;}
   u O=0,T=0;int g=supp(A,a,c,1,z,&O,&T);int rr=r0[k]-s;int h=0;if(rr)h=supp(B,b,c,s?0:1,z,&O,&T);
   if(g+h<13-k||h<rr||(N1&~O)||(N2&~T)){chg=true;continue;}L[o++]=c;for(;0;);}
   n=o;}}
 kept[k]+=a+b;}
static bool rec(int k){if(k==ACL)ac(k);
 nodes[k]++; if(k==14)return true;
 u*A=LA[k],*B=LB[k];int a=nA[k],b=nB[k];u*R=m[k];
 if(b<r0[k]||a+b<14-k)return false;
 u pl[20];int np=1;for(int q=(a+7)/8+(b+7)/8;q;q>>=1)np++;__m512i PP[16];for(int j=0;j<np;j++)PP[j]=_mm512_setzero_si512();vadd(PP,A,a);vadd(PP,B,b);np=hsum(PP,np,pl);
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
  nA[k+1]=filt(A,a,z,c,1,LA[k+1]);
  nB[k+1]=rr?filt(B,b,z,c,t?0:1,LB[k+1]):0;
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
