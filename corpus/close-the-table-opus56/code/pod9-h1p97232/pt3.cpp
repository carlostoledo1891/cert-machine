#include <bits/stdc++.h>
#include <immintrin.h>
#include <sys/mman.h>
using namespace std; typedef unsigned __int128 U; typedef uint8_t u8;
static uint64_t s0=88172645463325252ULL; inline uint64_t rn(){s0^=s0<<13;s0^=s0>>7;s0^=s0<<17;return s0;} inline double ru(){return (rn()>>11)*0x1p-53;}
vector<U> load(const char*f){vector<U>r;ifstream i(f,ios::binary);char b[16];while(i.read(b,16)){U u=0;for(int j=0;j<11;j++)u|=(U)1<<b[j];r.push_back(u);}return r;}
inline int I(U a,U b){U c=a&b;return __builtin_popcountll(c)+__builtin_popcountll(c>>64);}
int N,P;u8*W;const int K=14;vector<U>C,C1;
struct R{int s[K];u8*c;int E;};
int main(int ac,char**av){s0^=atoll(av[1])*0x9E3779B97F4A7C15ULL;for(int i=0;i<20;i++)rn();double Tl=atof(av[2]),Th=atof(av[3]);int NR=atoi(av[4]);double secs=atof(av[5]);
 C=load("c0.bin");C1=load("c1.bin");N=C.size();P=(N+63)/64*64;W=(u8*)aligned_alloc(1<<21,((size_t)N*P+(1<<21))>>21<<21);madvise(W,(size_t)N*P,MADV_HUGEPAGE);memset(W,200,(size_t)N*P);
 u8 w[12]={1,0,1,3,5,7,9,11,13,14,15,15};
 for(int i=0;i<N;i++)for(int j=0;j<N;j++)W[(size_t)i*P+j]=w[I(C[i],C[j])];
 vector<R>r(NR);vector<double>T(NR);
 for(int k=0;k<NR;k++){T[k]=Tl*pow(Th/Tl,NR>1?k/(NR-1.):0);r[k].c=(u8*)aligned_alloc(64,P);memset(r[k].c,0,P);for(int i=0;i<K;i++){int x=r[k].s[i]=rn()%N;u8*a=W+(size_t)x*P;for(int j=0;j<P;j++)r[k].c[j]=min(255,r[k].c[j]+a[j]);}
  int e=0;for(int i=0;i<K;i++)for(int j=0;j<i;j++)e+=W[(size_t)r[k].s[i]*P+r[k].s[j]];r[k].E=e;}
 for(int k=0;k<NR;k++){for(int j=N;j<P;j++)r[k].c[j]=0;}
 vector<double>sumE(NR),sw(NR);vector<int>mn(NR,999);long it=0;map<vector<int>,long>D;vector<array<long,16>>H(NR);int best=999,bk=0;auto t0=chrono::steady_clock::now();double lastp=0;
 vector<array<double,16>>bw(NR);for(int k=0;k<NR;k++)for(int l=0;l<16;l++)bw[k][l]=exp(-l/T[k]);
 vector<u8>pad(P,0);
 while(1){it++;
  for(int k=0;k<NR;k++){R&q=r[k];u8*c=q.c;
   for(int step=0;step<K;step++){int i=rn()%K;u8*a=W+(size_t)q.s[i]*P;__m256i m=_mm256_set1_epi8(-1);
    for(int j=0;j<P;j+=32){__m256i v=_mm256_sub_epi8(_mm256_load_si256((__m256i*)(c+j)),_mm256_load_si256((__m256i*)(a+j)));_mm256_store_si256((__m256i*)(c+j),v);
      if(j+32<=N)m=_mm256_min_epu8(m,v);}
    int mi=255;u8 t[32];_mm256_storeu_si256((__m256i*)t,m);for(int z=0;z<32;z++)mi=min(mi,(int)t[z]);for(int j=N/32*32;j<N;j++)mi=min(mi,(int)c[j]);
    long cn[6]={0};const int L=5;
    {__m256i ac[6];for(int l=0;l<L;l++)ac[l]=_mm256_setzero_si256();
     for(int j=0;j+32<=N;j+=32){__m256i v=_mm256_load_si256((__m256i*)(c+j));for(int l=0;l<L;l++)cn[l]+=__builtin_popcount(_mm256_movemask_epi8(_mm256_cmpeq_epi8(v,_mm256_set1_epi8(mi+l))));}
     for(int j=N/32*32;j<N;j++)if(c[j]-mi<L)cn[c[j]-mi]++;}
    double tot=0;for(int l=0;l<L;l++)tot+=cn[l]*bw[k][l];double u=ru()*tot;int l=0;while(l<L-1&&u>=cn[l]*bw[k][l]){u-=cn[l]*bw[k][l];l++;}while(!cn[l])l--;
    long id=rn()%cn[l];int pick=-1;
    for(int j=0;j<N;j+=32){if(j+32<=N){unsigned mm=_mm256_movemask_epi8(_mm256_cmpeq_epi8(_mm256_load_si256((__m256i*)(c+j)),_mm256_set1_epi8(mi+l)));int pc=__builtin_popcount(mm);if(id>=pc){id-=pc;continue;}while(id--)mm&=mm-1;pick=j+__builtin_ctz(mm);break;}
      else{for(int z=j;z<N;z++)if(c[z]==mi+l&&id--==0){pick=z;break;}}}
    int old=0;{int os=q.s[i];old=c[os];}
    q.E+=c[pick]-old;q.s[i]=pick;a=W+(size_t)pick*P;for(int j=0;j<P;j+=32)_mm256_store_si256((__m256i*)(c+j),_mm256_add_epi8(_mm256_load_si256((__m256i*)(c+j)),_mm256_load_si256((__m256i*)(a+j))));
    mn[k]=min(mn[k],q.E);
    if(q.E<=3||(q.E<=5&&(rn()&255)==0)){ // try exact: greedy largest valid subset, then extend
      vector<U>S;for(int z=0;z<K;z++)S.push_back(C[q.s[z]]);
      while(1){int wb=0,wi=-1;for(int a1=0;a1<(int)S.size();a1++){int e=0;for(int b1=0;b1<(int)S.size();b1++)if(a1!=b1)e+=I(S[a1],S[b1])>1;if(e>wb)wb=e,wi=a1;}if(wi<0)break;S.erase(S.begin()+wi);}
      if((int)S.size()>=bk||S.size()>=13){
       for(auto*V:{&C,&C1})for(U x:*V){bool ok=1;for(U y:S)if(I(x,y)>1){ok=0;break;}if(ok)S.push_back(x);}
       if((int)S.size()>bk){bk=S.size();ofstream o(av[6]);for(U x:S){for(int e=0;e<97;e++)if(x>>e&1)o<<e<<" ";o<<"\n";}o.close();printf("FOUND %d new\n",bk);fflush(stdout);if(bk>=15)return 0;}}}
   }
   sumE[k]+=q.E;H[k][min(q.E,15)]++; if(q.E<=4){vector<int>z(q.s,q.s+K);sort(z.begin(),z.end());D[z]++;}}
  for(int k=(it&1);k+1<NR;k+=2){double d=(1/T[k]-1/T[k+1])*(r[k].E-r[k+1].E);if(d>=0||ru()<exp(d)){swap(r[k],r[k+1]);sw[k]+=2;}}
  if(it%200==0){double t=chrono::duration<double>(chrono::steady_clock::now()-t0).count();if(t-lastp>20){lastp=t;printf("t%.0f it%ld\n",t,it);for(int k=0;k<NR;k++)printf(" T%.3f E%.1f mn%d sw%.2f;",T[k],sumE[k]/it,mn[k],sw[k]/it);puts("");fflush(stdout);}if(t>secs){for(int k=0;k<NR;k++){{printf("T %.4f %.5f",T[k],sumE[k]/it);for(long h:H[k])printf(" %ld",h);}puts("");}printf("distinct %zu\n",D.size());vector<pair<long,vector<int>>>V;for(auto&e:D)V.push_back({e.second,e.first});sort(V.rbegin(),V.rend());for(int i=0;i<(int)V.size()&&i<25;i++){printf("%ld:",V[i].first);for(int z:V[i].second)printf(" %d",z);puts("");}return 0;}}
 }}
