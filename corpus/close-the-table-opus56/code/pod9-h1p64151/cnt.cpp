// count 9-sets meeting each given block exactly once
#include <bits/stdc++.h>
using namespace std; int D[64]; vector<vector<int>> G; long long cnt; long long per[64];int zero=0; vector<int> z;
int ch[9];
void rec(int m,int k){ if(m==0x7fff){ if(k==9){cnt++;} else if(k==8){cnt+=1;} return;}
 if(k>=9)return; int best=-1,bn=99;
 for(int i=0;i<15;i++) if(!(m>>i&1)){int n=0;for(int e:G[i]) if(!(m&D[e]))n++; if(n<bn)bn=n,best=i;}
 for(int e:G[best]) if(!(m&D[e])&&__builtin_popcount(D[e])<5) rec(m|D[e],k+1);}
int main(){ifstream f("g.txt");int x;G.assign(15,{});for(int i=0;i<15;i++)for(int j=0;j<9;j++){f>>x;G[i].push_back(x);D[x]|=1<<i;}
 rec(0,0);printf("cands %lld\n",cnt);}
