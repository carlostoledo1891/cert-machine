#include <bits/stdc++.h>
using namespace std;
int G[18][10]; int m[81]; int deg[81];
vector<array<int,10>> sols; long long cnt[11];
int cur[10];
vector<int> zeros;
FILE* out;
void emit(int s){
    cnt[s]++;
    int need=10-s; int z=zeros.size();
    // choose need zeros
    for(int mask=0;mask<(1<<z);mask++){ if(__builtin_popcount(mask)!=need) continue;
        int b[10]; int k=0; for(int i=0;i<s;i++) b[k++]=cur[i];
        for(int i=0;i<z;i++) if(mask>>i&1) b[k++]=zeros[i];
        sort(b,b+10);
        for(int i=0;i<10;i++) fprintf(out,"%d%c",b[i],i==9?'\n':' ');
    }
}
void dfs(int cov,int s){
    if(cov==(1<<18)-1){ if(s>=7) emit(s); return; }
    if(s==10) return;
    int g=__builtin_ctz(~cov);
    for(int i=0;i<10;i++){ int p=G[g][i]; if(m[p]&cov) continue; cur[s]=p; dfs(cov|m[p],s+1); }
}
int main(){
    FILE* f=fopen("given.txt","r");
    for(int g=0;g<18;g++) for(int i=0;i<10;i++){ fscanf(f,"%d",&G[g][i]); m[G[g][i]]|=1<<g; deg[G[g][i]]++; }
    for(int p=0;p<81;p++) if(!deg[p]) zeros.push_back(p);
    out=fopen("cands.txt","w");
    dfs(0,0); fclose(out);
    for(int s=0;s<=10;s++) printf("size %d: %lld\n",s,cnt[s]);
}
