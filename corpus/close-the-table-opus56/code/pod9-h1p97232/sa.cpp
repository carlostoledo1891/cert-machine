#include <bits/stdc++.h>
using namespace std; typedef uint64_t u64;
static u64 s0;inline u64 rn(){s0^=s0<<13;s0^=s0>>7;s0^=s0<<17;return s0;}inline double ru(){return (rn()>>11)*0x1p-53;}
int G[23][11];int col[38][38];/* pair->block id among old, -1 */ bool on[24][97];
signed char tr[38][38][38];int ph[38];
int S3[38][38][38]; 
inline int val(int a,int b,int c,int x,int y,int z){if(x>=23||y>=23||z>=23)return 0;int u=tr[a][b][c],v=tr[x][y][z];return u?(v?2:-2):(v?-2:0);}
int loc(int a){int s=0;for(int b=0;b<23;b++)if(b!=a)for(int c=b+1;c<23;c++)if(c!=a)s+=val(a,b,c,ph[a],ph[b],ph[c]);return s;}
int main(int ac,char**av){s0=atoll(av[1])*0x9E3779B97F4A7C15ULL+1;double secs=atof(av[2]);int FX=atoi(av[3]);for(int i=0;i<9;i++)rn();
 {ifstream f("given.json");string s((istreambuf_iterator<char>(f)),{});for(char&c:s)if(!isdigit(c))c=' ';stringstream ss(s);for(int i=0;i<23;i++)for(int j=0;j<11;j++){ss>>G[i][j];on[i][G[i][j]]=1;}}
 for(int a=0;a<23;a++)for(int b=0;b<23;b++)for(int c=0;c<23;c++)if(a!=b&&b!=c&&a!=c)for(int x=0;x<97;x++)if(on[a][x]&&on[b][x]&&on[c][x])tr[a][b][c]=1;
 auto t0=chrono::steady_clock::now();int best=-99;map<int,int>H;int runs=0;
 while(chrono::duration<double>(chrono::steady_clock::now()-t0).count()<secs){runs++;
  for(int i=0;i<38;i++)ph[i]=i;for(int i=37;i;i--)swap(ph[i],ph[rn()%(i+1)]);
  auto tot=[&]{int s=0;for(int a=0;a<23;a++)for(int b=a+1;b<23;b++)for(int c=b+1;c<23;c++)s+=val(a,b,c,ph[a],ph[b],ph[c]);return s;};
  auto fx=[&]{int s=0;for(int i=0;i<23;i++)s+=ph[i]==i;return max(0,s-FX);};
  int E=tot();int f=fx();const int IT=400000;double T0=5,T1=1.0;int mb=E;
  for(int it=0;it<IT;it++){double T=T0*pow(T1/T0,(double)it/IT);int a=rn()%23,b=rn()%38;if(a==b)continue;if(ph[a]>=23&&ph[b]>=23)continue;
   auto two=[&]{int s=loc(a);if(b<23){s+=loc(b);for(int c=0;c<23;c++)if(c!=a&&c!=b)s-=val(a,b,c,ph[a],ph[b],ph[c]);}return s;};
   int o=two();swap(ph[a],ph[b]);int n=two();int nf=fx();double de=n-o-20*(nf-f);if(de>=0||ru()<exp(de/T)){E+=n-o;f=nf;if(!f&&E>mb)mb=E;}else swap(ph[a],ph[b]);}
  H[E]++;if(E>best&&!f){best=E;int cc=0,dm=0;for(int a=0;a<23;a++){dm+=ph[a]<23;for(int b=a+1;b<23;b++)for(int c=b+1;c<23;c++)cc+=tr[a][b][c]&&ph[a]<23&&ph[b]<23&&ph[c]<23&&tr[ph[a]][ph[b]][ph[c]];}
   printf("best %d dom %d col %d:",best,dm,cc);for(int a=0;a<23;a++)printf(" %d",ph[a]<23?ph[a]:-1);puts("");fflush(stdout);}
 }
 printf("runs %d ",runs);for(auto&e:H)printf("%d:%d ",e.first,e.second);puts("");}
