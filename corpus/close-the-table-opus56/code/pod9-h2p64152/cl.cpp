#include <bits/stdc++.h>
using namespace std; typedef unsigned long long u;
int main(){ifstream f("given.txt");u adj[64];for(int i=0;i<64;i++)adj[i]=~(1ull<<i);
for(int b=0;b<15;b++){int v[9];for(int&x:v)f>>x;for(int x:v)for(int y:v)adj[x]&=~(1ull<<y);}
long c=0;FILE*o=fopen("cl.bin","wb");
function<void(u,u,int)> r=[&](u cand,u cur,int k){if(k==9){c++;fwrite(&cur,8,1,o);return;}
 while(__builtin_popcountll(cand)>=9-k){int i=__builtin_ctzll(cand);cand&=cand-1;r(cand&adj[i],cur|1ull<<i,k+1);}};
r(~0ull,0,0);fclose(o);printf("cliques %ld\n",c);}
