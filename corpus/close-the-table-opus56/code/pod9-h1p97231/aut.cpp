#include <bits/stdc++.h>
using namespace std;
int q,minfull;int col[23][23][23];int f[23];bool used[23],dom[23];vector<int> D;long long nodes=0;double bestS=-99;vector<string> tr;double thr;
// score increments
inline bool add(int a,int b,double&s){ // define f(a)=b ; compare triples with pairs in D
  int n=D.size();for(int i=0;i<n;i++)for(int j=0;j<i;j++){int x=D[i],y=D[j];int u=col[a][x][y],w=col[b][f[x]][f[y]];if(u!=w)return false;s+=u?3.9:0.1;}
  D.push_back(a);f[a]=b;return true;}
double cur=0;int nf=0,np=0;
void rep(double s){ if(s>bestS-6){bestS=max(bestS,s);printf("score %.1f full %d part %d nodes %lld :",s,nf,np,nodes);for(auto&t:tr)printf(" %s",t.c_str());puts("");fflush(stdout);} }
void arcs(int from,double s){ nodes++; // q==3 partial
  rep(s-4.5*(np*1.0+nf*2)); 
  for(int a=from;a<23;a++)if(!used[a])for(int b=0;b<23;b++)if(b!=a&&!used[b]){double t=s;if(!add(a,b,t))continue;used[a]=used[b]=1;np++;tr.push_back(to_string(a)+">"+to_string(b));
     arcs(a+1,t);tr.pop_back();np--;used[a]=used[b]=0;D.pop_back();}
}
void full(int from,double s){nodes++;
  if(q==2)rep(s*0.5-3.5*nf-1.0*np); else if(nf>=minfull)arcs(0,s);
  for(int a=from;a<23;a++)if(!used[a]){
    if(q==2){ // fixed or swapped
      double t=s;if(add(a,a,t)){used[a]=1;np++;tr.push_back(to_string(a));full(a+1,t);tr.pop_back();np--;used[a]=0;D.pop_back();}
      for(int b=a+1;b<23;b++)if(!used[b]){t=s;if(!add(a,b,t))continue;if(add(b,a,t)){used[a]=used[b]=1;nf++;tr.push_back(to_string(a)+"-"+to_string(b));full(a+1,t);tr.pop_back();nf--;used[a]=used[b]=0;D.pop_back();}D.pop_back();}
    } else for(int b=a+1;b<23;b++)if(!used[b])for(int c=a+1;c<23;c++)if(c!=b&&!used[c]){ size_t k=D.size();double t=s;
      if(add(a,b,t)&&add(b,c,t)&&add(c,a,t)){used[a]=used[b]=used[c]=1;nf++;tr.push_back("("+to_string(a)+" "+to_string(b)+" "+to_string(c)+")");full(a+1,t);tr.pop_back();nf--;used[a]=used[b]=used[c]=0;}
      D.resize(k);}
  }
}
int main(int a,char**v){q=atoi(v[1]);minfull=a>2?atoi(v[2]):0;FILE*fi=fopen("given.txt","r");vector<int> at[97];int x;for(int i=0;i<23;i++)for(int j=0;j<11;j++){if(fscanf(fi,"%d",&x)!=1)return 1;at[x].push_back(i);}
 for(auto&L:at)for(int i:L)for(int j:L)for(int k:L)if(i!=j&&j!=k&&i!=k)col[i][j][k]=1;
 full(0,0);printf("done %lld t %f\n",nodes,clock()/1e6);}
