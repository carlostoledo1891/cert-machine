#include <bits/stdc++.h>
using namespace std; typedef unsigned long long u;
static u s[2];static inline u rng(){u a=s[0],b=s[1];s[0]=b;a^=a<<23;s[1]=a^b^(a>>17)^(b>>26);return s[1]+b;}
int G[29][9];
int main(int c,char**v){int seed=atoi(v[1]);double T0=atof(v[2]),T1=atof(v[3]);double M=atof(v[4]);double tl=atof(v[5]);
 s[0]=seed*0x9E3779B97F4A7C15ull+1;s[1]=seed*77777ull+12345;for(int i=0;i<50;i++)rng();
 ifstream f("given.txt");for(int b=0;b<15;b++)for(int j=0;j<9;j++)f>>G[b][j];
 static int cnt[64][64];int P[14][64];auto t0=time(0);map<int,int>h;int run=0;
 while(time(0)-t0<tl){memset(cnt,0,sizeof cnt);
  for(int b=0;b<15;b++)for(int i=0;i<9;i++)for(int j=0;j<9;j++)if(i!=j)cnt[G[b][i]][G[b][j]]++;
  int cost=0;
  for(int b=0;b<14;b++){for(int i=0;i<64;i++)P[b][i]=i;for(int i=0;i<9;i++)swap(P[b][i],P[b][i+rng()%(64-i)]);
   for(int i=0;i<9;i++)for(int j=0;j<i;j++){int x=P[b][i],y=P[b][j];cost+=cnt[x][y];cnt[x][y]++;cnt[y][x]++;}}
  int best=cost;double T=T0;long N=M;double al=pow(T1/T0,1000.0/N);double ex[64];
  for(long it=0;it<N&&cost;it++){if(it%1000==0){T*=al;for(int i=0;i<64;i++)ex[i]=exp(-i/T)*4294967296.0;}
   u r=rng();int*p=P[(r&0xffff)*14>>16];int i=((r>>16)&0xffff)*9>>16;int j=9+((((r>>32)&0xffff)*55)>>16);
   int x=p[i],y=p[j];int*cx=cnt[x],*cy=cnt[y];int d=0;
   for(int k=0;k<9;k++){int z=p[k];d+=cy[z]-cx[z];}
   d-=cy[x]-0; d+=8; // k==i: cy[x]-cx[x](0); each removed pair saves cnt-1
   if(d<=0||(d<64&&(double)(rng()>>32)<ex[d])){
    for(int k=0;k<9;k++)if(k!=i){int z=p[k];cx[z]--;cnt[z][x]--;cy[z]++;cnt[z][y]++;}
    p[i]=y;p[j]=x;cost+=d;if(cost<best)best=cost;}
  }
  h[best]++;run++;
  if(run%5==0||best==0){printf("t%ld run%d:",(long)(time(0)-t0),run);for(auto&q:h)printf(" %d:%d",q.first,q.second);puts("");fflush(stdout);}
  if(cost==0){FILE*o=fopen("answer.json","w");fprintf(o,"[");for(int b=0;b<29;b++){fprintf(o,b?",[":"[");for(int k=0;k<9;k++)fprintf(o,k?",%d":"%d",b<15?G[b][k]:P[b-15][k]);fprintf(o,"]");}fprintf(o,"]\n");fclose(o);puts("SOLVED");return 0;}
 }}
