// exact covers of the 23 given blocks by 11 points; prints count, optionally saves
#include <bits/stdc++.h>
using namespace std; typedef unsigned long long u64; typedef unsigned U;
int d[97];U m[97];vector<int> at[23];long long cnt=0;int S[11];vector<int> zero;FILE*f;long long bydeg5=0;
time_t t0;
void rec(U cov,int n){
  if(cov==(1u<<23)-1){int r=11-n; if(r<0||r>(int)zero.size())return; if(r==1){S[n]=zero[0];}
    cnt++; if(f){unsigned char c[11];for(int i=0;i<11;i++)c[i]=S[i];fwrite(c,1,11,f);} return;}
  int left=23-__builtin_popcount(cov),r=11-n; if(r<=0||left>5*r||left<r-(int)zero.size())return;
  int best=99,bi=-1;for(int g=0;g<23;g++)if(!(cov>>g&1)){int c=0;for(int p:at[g])if(!(m[p]&cov))c++;if(c<best){best=c;bi=g;}}
  if(!best)return;
  for(int p:at[bi])if(!(m[p]&cov)){S[n]=p;rec(cov|m[p],n+1);}
}
int main(int c,char**v){f=c>1?fopen(v[1],"wb"):0;int x;char ch;FILE*g=fopen("given.txt","r");for(int i=0;i<23;i++)for(int j=0;j<11;j++){if(fscanf(g,"%d",&x)!=1)return 1;m[x]|=1u<<i;at[i].push_back(x);}
 for(int p=0;p<97;p++){d[p]=__builtin_popcount(m[p]);if(!d[p])zero.push_back(p);}
 for(int p:at[0]){S[0]=p;long long b=cnt;rec(m[p],1);printf("pt %d deg %d: %lld\n",p,d[p],cnt-b);fflush(stdout);}
 printf("total %lld\n",cnt);if(f)fclose(f);}
