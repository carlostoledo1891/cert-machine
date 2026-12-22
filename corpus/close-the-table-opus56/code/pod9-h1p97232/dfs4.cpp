#include <bits/stdc++.h>
#include <immintrin.h>
using namespace std; typedef unsigned __int128 U; typedef uint64_t u64;
vector<U> load(const char*f){vector<U>r;ifstream i(f,ios::binary);char b[16];while(i.read(b,16)){U u=0;for(int j=0;j<11;j++)u|=(U)1<<b[j];r.push_back(u);}return r;}
inline int pc(U c){return __builtin_popcountll(c)+__builtin_popcountll(c>>64);}
vector<U>C,C1;U old[23];int d[97];U conf0[97];int LIM;const char*outf;int bestk=0;long nd[20];double tstart;
double now(){return chrono::duration<double>(chrono::steady_clock::now().time_since_epoch()).count();}
struct Gr{int n,w;vector<int>id;vector<u64>a;vector<u64>e;u64*A(int i){return &a[(size_t)i*w];}u64*E(int x){return &e[(size_t)x*w];}};
void setE(Gr&g){g.e.assign((size_t)97*g.w,0);for(int i=0;i<g.n;i++){U c=C[g.id[i]];u64 l=c,h=c>>64;while(l){int x=__builtin_ctzll(l);l&=l-1;g.E(x)[i>>6]|=1ull<<(i&63);}while(h){int x=64+__builtin_ctzll(h);h&=h-1;g.E(x)[i>>6]|=1ull<<(i&63);}}}
void comp(Gr&s,const u64*m,Gr&t){t.id.clear();vector<int>loc;for(int i=0;i<s.n;i++)if(m[i>>6]>>(i&63)&1){t.id.push_back(s.id[i]);loc.push_back(i);}
 t.n=t.id.size();t.w=(t.n+63)/64;t.w=(t.w+7)/8*8;if(!t.w)t.w=8;t.a.assign((size_t)t.n*t.w+1,0);
 for(int i=0;i<t.n;i++){u64*r=s.A(loc[i]),*o=t.A(i);int p=0;for(int w=0;w<s.w;w++){u64 mm=m[w];if(!mm)continue;u64 v=_pext_u64(r[w],mm);int k=__builtin_popcountll(mm);o[p>>6]|=v<<(p&63);if((p&63)+k>64)o[(p>>6)+1]|=v>>(64-(p&63));p+=k;}}
 setE(t);}
inline int cntand(const u64*a,const u64*b,int w){int s=0;for(int i=0;i<w;i++)s+=__builtin_popcountll(a[i]&b[i]);return s;}
int KS=5;U rows[20];int cov[97];
void sol(int k){
 vector<U>S(rows,rows+k);for(auto*V:{&C,&C1})for(U x:*V){bool ok=1;for(U y:S)if(pc(x&y)>1){ok=0;break;}if(ok)S.push_back(x);}
 if((int)S.size()>bestk){bestk=S.size();ofstream o(outf);for(U x:S){for(int e=0;e<97;e++)if(x>>e&1)o<<e<<" ";o<<"\n";}o.close();printf("FOUND %d t%.0f\n",bestk,now()-tstart);fflush(stdout);if(bestk>=15)exit(0);}}
bool addD(U&D,int x,int k){U c=conf0[x];for(int i=0;i<k;i++)if(rows[i]>>x&1)c|=rows[i];if(c&D)return false;D|=(U)1<<x;return pc(D)<=LIM;}
vector<int>EL; // elements with d<=3
void rec(Gr&g,u64*P,int k,U D){
 nd[k]++;int w=g.w; if(k==2){static double lp=0;if(now()-lp>8){lp=now();printf("t%.0f",lp-tstart);for(int z=1;z<15;z++)printf(" %ld",nd[z]);puts("");fflush(stdout);}}
 if(k>=12&&k>=bestk)sol(k);
 if(k==14)return;
 int tot=0;for(int i=0;i<w;i++)tot+=__builtin_popcountll(P[i]);if(tot<14-k)return;
 while(1){
 int bx=-1,bs=1<<30;
 for(int x:EL){int need=4-d[x]-cov[x];if(need<=0)continue;bool in=D>>x&1;need-=in;if(need<=0)continue;
  int c=cntand(P,g.E(x),w);
  if(c<need){if(in||c<need-1)return;if(!addD(D,x,k))return;need--;if(!need)continue;}
  int sc=c-need;if(sc<bs)bs=sc,bx=x;}
 if(bx<0){ // free
  for(int i=0;i<w;i++)while(P[i]){int j=i*64+__builtin_ctzll(P[i]);P[i]&=P[i]-1;U c=C[g.id[j]];if(pc(c&D)>1)continue;
   u64 Q[256];u64*a=g.A(j);for(int z=0;z<w;z++)Q[z]=P[z]&a[z];rows[k]=c;for(int x=0;x<97;x++)if(c>>x&1){cov[x]++;if(d[x]+cov[x]>=5){u64*e=g.E(x);for(int z=0;z<w;z++)Q[z]&=~e[z];}}
   rec(g,Q,k+1,D);for(int x=0;x<97;x++)if(c>>x&1)cov[x]--;}
  return;}
 u64*e=g.E(bx);int c0=bs+(4-d[bx]-cov[bx]-(int)(D>>bx&1));
 for(int i=0;i<w;i++){u64 m;while((m=P[i]&e[i])){
   int need=4-d[bx]-cov[bx]-(int)(D>>bx&1);
   if(c0<need){ if(D>>bx&1)return; if(k<KS)return; if(!addD(D,bx,k))return; need--; if(!need)goto next;}
   int j=i*64+__builtin_ctzll(m);P[i]&=~(1ull<<(j&63));c0--;U c=C[g.id[j]];if(pc(c&D)>1)continue;
   u64 Q[256];u64*a=g.A(j);for(int z=0;z<w;z++)Q[z]=P[z]&a[z];rows[k]=c;
   {u64 l=c,h=c>>64;while(l){int x=__builtin_ctzll(l);l&=l-1;cov[x]++;if(d[x]+cov[x]>=5){u64*e2=g.E(x);for(int z=0;z<w;z++)Q[z]&=~e2[z];}}while(h){int x=64+__builtin_ctzll(h);h&=h-1;cov[x]++;if(d[x]+cov[x]>=5){u64*e2=g.E(x);for(int z=0;z<w;z++)Q[z]&=~e2[z];}}}
   if(k<3){Gr*t=new Gr;Q[w]=0;comp(g,Q,*t);vector<u64>F(t->w+1,0);for(int z=0;z<t->n;z++)F[z>>6]|=1ull<<(z&63);rec(*t,F.data(),k+1,D);delete t;}
   else rec(g,Q,k+1,D);
   {u64 l=c,h=c>>64;while(l){int x=__builtin_ctzll(l);l&=l-1;cov[x]--;}while(h){int x=64+__builtin_ctzll(h);h&=h-1;cov[x]--;}}
 }}
 { if(k<KS)return; if(!(D>>bx&1)){if(!addD(D,bx,k))return;} else {return;} }
 next:;
 }
}
int main(int ac,char**av){int part=atoi(av[1]),np=atoi(av[2]),x0=atoi(av[3]);LIM=8;KS=atoi(av[6]);outf=av[4];double secs=atof(av[5]);tstart=now();
 C=load("c0.bin");C1=load("c1.bin");mt19937 r(5);shuffle(C.begin(),C.end(),r);
 {ifstream f("given.json");string s((istreambuf_iterator<char>(f)),{});for(char&c:s)if(!isdigit(c))c=' ';stringstream ss(s);for(int i=0;i<23;i++)for(int j=0;j<11;j++){int x;ss>>x;old[i]|=(U)1<<x;d[x]++;}}
 for(int i=0;i<23;i++)for(int x=0;x<97;x++)if(old[i]>>x&1)conf0[x]|=old[i];
 for(int x=0;x<97;x++)if(d[x]<=3)EL.push_back(x);
 Gr g;g.n=C.size();g.w=(g.n+63)/64;g.w=(g.w+7)/8*8;for(int i=0;i<g.n;i++)g.id.push_back(i);g.a.assign((size_t)g.n*g.w,0);
 for(int i=0;i<g.n;i++)for(int j=0;j<g.n;j++)if(pc(C[i]&C[j])==1)g.A(i)[j>>6]|=1ull<<(j&63);setE(g);
 vector<u64>P(g.w,0);for(int i=0;i<g.n;i++)P[i>>6]|=1ull<<(i&63);
 int q=0,tq=0;for(int j=0;j<g.n;j++)if(C[j]>>x0&1)tq++;printf("top %d t%.1f\n",tq,now()-tstart);fflush(stdout);double lp=now();
 for(int j=0;j<g.n;j++)if(C[j]>>x0&1){P[j>>6]&=~(1ull<<(j&63));if(q++%np!=part)continue;
  u64 Q[256]={0};for(int z=0;z<g.w;z++)Q[z]=P[z]&g.A(j)[z];rows[0]=C[j];for(int x=0;x<97;x++)if(C[j]>>x&1){cov[x]++;if(d[x]+cov[x]>=5)for(int z=0;z<g.w;z++)Q[z]&=~g.E(x)[z];}
  Gr t;comp(g,Q,t);vector<u64>F(t.w+1,0);for(int z=0;z<t.n;z++)F[z>>6]|=1ull<<(z&63);rec(t,F.data(),1,0);
  for(int x=0;x<97;x++)if(C[j]>>x&1)cov[x]--;
  printf("q%d/%d t%.0f n%d :",q,tq,now()-tstart,t.n);for(int z=1;z<15;z++)printf(" %ld",nd[z]);puts("");fflush(stdout);if(now()-tstart>secs)return 0;}
 puts("DONE");}
