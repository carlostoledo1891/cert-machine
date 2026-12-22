s=open('cf.cpp').read()
a=s.index('int W; typedef'); a2=s.index('void out()'); b=s.index('bool dfs('); m=s.index('int main(')
s=s[:a]+'''#include <immintrin.h>
typedef vector<u> BS; int W; vector<BS> A,El; long long nodes; vector<u> ch; int need[64]; size_t bestd;
struct L{int W; vector<u> K; vector<u> A; vector<u> El;}; L lv[5];
'''+s[a2:b]+r'''
void compact(const L&p,const u*a,L&q){ int n=0;for(int i=0;i<p.W;i++)n+=__builtin_popcountll(a[i]); q.W=(n+63)/64; int R=(q.W+7)&~7; q.W=R?R:8; int Q=q.W;
 q.K.resize(n); q.A.assign((size_t)n*Q,0); q.El.assign(64*Q,0);
 static vector<int> w,off,sh; w.clear();off.clear();sh.clear();int t=0;for(int i=0;i<p.W;i++)if(a[i]){w.push_back(i);off.push_back(t/64);sh.push_back(t%64);t+=__builtin_popcountll(a[i]);}
 int nw=w.size();
 auto pk=[&](const u*src,u*dst){for(int k=0;k<nw;k++){u x=_pext_u64(src[w[k]],a[w[k]]);dst[off[k]]|=x<<sh[k]; if(sh[k]){u h=x>>(64-sh[k]); if(h)dst[off[k]+1]|=h;}}};
 int r=0;for(int k=0;k<nw;k++){u x=a[w[k]];while(x){int c=w[k]*64+__builtin_ctzll(x);x&=x-1;q.K[r]=p.K[c];pk(&p.A[(size_t)c*p.W],&q.A[(size_t)r*Q]);r++;}}
 for(int e=0;e<64;e++)if(need[e]>0)pk(&p.El[e*p.W],&q.El[e*Q]);}
bool dfs(const L*p,const u*a0){ nodes++; int dep=ch.size(); if((size_t)dep>bestd)bestd=dep; if(dep==14){out();return true;}
 int W=p->W; alignas(64) u a[256]; memcpy(a,a0,W*8);
 u fin=0; if(dep) fin=ch.back(); 
 for(u z=fin;z;z&=z-1){int e=__builtin_ctzll(z); if(need[e]==0){const u*E=&p->El[e*W];for(int i=0;i<W;i++)a[i]&=~E[i];}}
 int be=-1;double bs=1e300;
 for(int e=0;e<64;e++) if(need[e]>0){int c=0;const u*E=&p->El[e*W];for(int i=0;i<W;i++)c+=__builtin_popcountll(a[i]&E[i]); if(c<need[e])return false; double s=double(c)/need[e]; if(s<bs)bs=s,be=e;}
 if(be<0)return false;
 if(dep>=1&&dep<=3){compact(*p,a,lv[dep]);p=&lv[dep];W=p->W;memset(a,0,W*8);for(size_t i=0;i<p->K.size();i++)a[i/64]|=1ull<<(i%64);}
 int left=0;const u*Eb=&p->El[be*W];for(int i=0;i<W;i++)left+=__builtin_popcountll(a[i]&Eb[i]);
 int nd=need[be],tot=left,qn=0; alignas(64) u na[256];
 for(int i=0;i<W;i++){ u w=a[i]&Eb[i]; while(w){int b=__builtin_ctzll(w);w&=w-1; if(left--<nd)return false; int c=i*64+b;
   a[i]&=~(1ull<<b); const u*Ac=&p->A[(size_t)c*W]; for(int j=0;j<W;j++)na[j]=a[j]&Ac[j];
   u s=p->K[c]; ch.push_back(s); for(u t=s;t;t&=t-1)need[__builtin_ctzll(t)]--;
   bool r=dfs(p,na); for(u t=s;t;t&=t-1)need[__builtin_ctzll(t)]++; ch.pop_back(); if(r)return true;
   if(!dep&&++qn%50==0){printf("   top %d/%d nodes %lld t %.1f\n",qn,tot,nodes,clock()/1e6);fflush(stdout);}}}
 return false;}
'''+s[m:]
s=s.replace('bool r=dfs(a);','''L&z=lv[0];z.W=W;z.K=K;z.A.clear();for(auto&r:A)z.A.insert(z.A.end(),r.begin(),r.end());z.El.clear();for(auto&r:El)z.El.insert(z.El.end(),r.begin(),r.end());
 if(W>256){puts("TOO WIDE");continue;} bool r=dfs(&lv[0],a.data());''').replace('best %zu\\n",r,nodes,bestd)','best %zu t %.1f\\n",r,nodes,bestd,clock()/1e6)')
open('ck.cpp','w').write(s)
