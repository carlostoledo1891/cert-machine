// enumerate 11-sets hitting each of 23 given blocks once (at most `miss` missed)
#include <bits/stdc++.h>
using namespace std; typedef unsigned __int128 U;
int G[23][11]; int m[97]; long cnt=0; int MISS; vector<int> cur; FILE*f; int hist[12];
void rec(int cov,int start0,int missed){
  int left=11-cur.size();
  if(cov==(1<<23)-1){ // fill with degree-0 points
    if(left==0){cnt++; for(int x:cur)fputc(x,f); fputc(missed,f);fputc(0,f);fputc(0,f);fputc(0,f);fputc(0,f);} 
    else if(left==1){cur.push_back(11);rec(cov,1,missed);cur.pop_back();}
    return;}
  int rem=23-__builtin_popcount(cov); if(rem>4*left||left==0&&!(MISS>missed))return;
  if(rem+1<left-0) return;
  int best=-1,bc=99;
  for(int b=0;b<23;b++)if(!(cov>>b&1)){int c=0;for(int j=0;j<11;j++)if(!(m[G[b][j]]&cov))c++; if(c<bc)bc=c,best=b;}
  if(left)for(int j=0;j<11;j++){int x=G[best][j]; if(m[x]&cov||__builtin_popcount(m[x])==5)continue; cur.push_back(x);rec(cov|m[x],0,missed);cur.pop_back();}
  if(missed<MISS){ rec(cov|1<<best,0,best+1);} 
}
int main(int c,char**v){MISS=0;int which=atoi(v[1]);f=fopen(v[2],"wb");FILE*g=fopen("given.json","r");int ch,k=0;string s;while((ch=fgetc(g))!=EOF)s+=isdigit(ch)?ch:' ';stringstream ss(s);for(int i=0;i<23;i++)for(int j=0;j<11;j++){ss>>G[i][j];m[G[i][j]]|=1<<i;}
 if(!which)rec(0,0,0); else for(int b=0;b<23;b++)rec(0|1<<b,0,b+1);
 printf("%ld\n",cnt);}
