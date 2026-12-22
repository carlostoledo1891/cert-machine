#include <bits/stdc++.h>
using namespace std; typedef uint64_t u; int D[64],d[64]; vector<vector<int>> G; vector<u> K,M; u gm[15];
void rec(int m,int k,u s,int miss,vector<u>&O){ int full=0x7fff&~(miss>=0?1<<miss:0);
 if((m&full)==full){ if(m!=full)return; if(k==9)O.push_back(s); else if(k==8&&!(s>>42&1))O.push_back(s|1ull<<42); return;}
 if(k>=9)return; int best=-1,bn=99;
 for(int i=0;i<15;i++) if((full>>i&1)&&!(m>>i&1)){int n=0;for(int e:G[i]) if(!(m&D[e]))n++; if(n<bn)bn=n,best=i;}
 for(int e:G[best]) if(!(m&D[e])&&d[e]<5&&(miss<0||!(D[e]>>miss&1))) rec(m|D[e],k+1,s|1ull<<e,miss,O);}
int W; typedef vector<u> BS; vector<BS> A1,A0,El; long long nodes; vector<u> ch; int need[64];
bool out(){ofstream o("answer.json");vector<vector<int>> B=G;for(u s:ch){vector<int>b;for(int e=0;e<64;e++)if(s>>e&1)b.push_back(e);B.push_back(b);}
 o<<"[";for(size_t i=0;i<B.size();i++){o<<(i?", [":"[");for(int j=0;j<9;j++)o<<(j?", ":"")<<B[i][j];o<<"]";}o<<"]\n";puts("FOUND");fflush(stdout);return true;}
size_t bestd=0;
bool dfs(BS a,BS z,int bud){ nodes++; if(ch.size()>bestd){bestd=ch.size();printf("depth %zu\n",bestd);fflush(stdout);} if(ch.size()==14)return out();
 int be=-1;double bs=1e18; vector<u> uni(W); for(int i=0;i<W;i++)uni[i]=a[i]|(bud?z[i]:0);
 for(int e=0;e<64;e++) if(need[e]>0){int c=0;const u*E=El[e].data();for(int i=0;i<W;i++)c+=__builtin_popcountll(uni[i]&E[i]); if(c<need[e])return false; double s=1;for(int t=0;t<need[e];t++)s*=double(c-t)/(t+1); if(s<bs)bs=s,be=e;}
 if(be<0)return false; int left=0;for(int i=0;i<W;i++)left+=__builtin_popcountll(uni[i]&El[be][i]);
 int nd=need[be];
 for(int i=0;i<W;i++){ u w=uni[i]&El[be][i]; while(w){int b=__builtin_ctzll(w);w&=w-1; if(left--<nd)return false; int c=i*64+b; bool isz=!(a[i]>>b&1);
   a[i]&=~(1ull<<b); z[i]&=~(1ull<<b);
   BS na(W),nz(W); int nb=bud&&!isz;
   for(int j=0;j<W;j++){ if(isz){na[j]=a[j]&A1[c][j];} else {na[j]=a[j]&A1[c][j]; if(nb)nz[j]=(a[j]&A0[c][j])|(z[j]&A1[c][j]);}}
   u s=K[c]; ch.push_back(s); for(u t=s;t;t&=t-1)need[__builtin_ctzll(t)]--;
   bool r=dfs(na,nz,nb); for(u t=s;t;t&=t-1)need[__builtin_ctzll(t)]++; ch.pop_back(); if(r)return true;}}
 return false;}
int main(int c,char**v){int mode=atoi(v[1]);ifstream f("g.txt");int x;G.assign(15,{});for(int i=0;i<15;i++)for(int j=0;j<9;j++){f>>x;G[i].push_back(x);D[x]|=1<<i;d[x]++;}
 rec(0,0,0,-1,K); for(int i=1;i<15;i++)if(i!=9)rec(0,0,0,i,M);
 sort(K.begin(),K.end());K.erase(unique(K.begin(),K.end()),K.end());sort(M.begin(),M.end());M.erase(unique(M.begin(),M.end()),M.end());
 printf("K %zu M %zu\n",K.size(),M.size());int n=K.size();W=(n+63)/64;for(int e=0;e<64;e++)need[e]=4-d[e];
 El.assign(64,BS(W));A1.assign(n,BS(W));A0=A1;
 for(int i=0;i<n;i++){for(int e=0;e<64;e++)if(K[i]>>e&1)El[e][i/64]|=1ull<<(i%64);for(int j=0;j<n;j++){int p=__builtin_popcountll(K[i]&K[j]);if(p==1)A1[i][j/64]|=1ull<<(j%64);if(p==0)A0[i][j/64]|=1ull<<(j%64);}}
 if(mode==1){BS a(W);for(int i=0;i<n;i++)a[i/64]|=1ull<<(i%64);dfs(a,BS(W),1);}
 else {mt19937 r(1);shuffle(M.begin(),M.end(),r);int q=0;for(u s:M){BS a(W);for(int i=0;i<n;i++)if(__builtin_popcountll(K[i]&s)==1)a[i/64]|=1ull<<(i%64);ch={s};for(u t=s;t;t&=t-1)need[__builtin_ctzll(t)]--;bool z=dfs(a,BS(W),0);for(u t=s;t;t&=t-1)need[__builtin_ctzll(t)]++;if(z)break;if(++q%1000==0){printf("M done %d nodes %lld\n",q,nodes);fflush(stdout);}}}
 printf("done mode %d nodes %lld\n",mode,nodes);}
