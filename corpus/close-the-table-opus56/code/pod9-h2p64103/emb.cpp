#include <bits/stdc++.h>
using namespace std;
int L[29][29]; int lineOf[64],used[64],G[10][10],m[10],ord_[10];bool uv[29];long long nodes=0,cnt=0;vector<vector<int>>bl;int g[10][9];
void out(){ // rows: dual vertex -> lines; map lines->given points
  vector<int> l2p(64,-1);vector<char>pu(64,0);
  for(int p=0;p<64;p++)if(lineOf[p]>=0){l2p[lineOf[p]]=p;pu[p]=1;}
  vector<vector<int>> R(29);for(int l=0;l<(int)bl.size();l++)for(int v:bl[l])R[v].push_back(l);
  for(int i=0;i<10;i++){vector<int>fr;for(int k=0;k<9;k++)if(!pu[g[i][k]])fr.push_back(g[i][k]);
    for(int l:R[m[i]])if(l2p[l]<0){if(fr.empty()){return;}l2p[l]=fr.back();pu[fr.back()]=1;fr.pop_back();}}
  int q=0;for(int l=0;l<64;l++)if(l2p[l]<0){while(pu[q])q++;l2p[l]=q;pu[q]=1;}
  vector<vector<int>>F;for(int i=0;i<10;i++)F.push_back(R[m[i]]);
  for(int v=0;v<29;v++)if(!uv[v])F.push_back(R[v]);
  ofstream o("answer.json");o<<"[";for(int i=0;i<29;i++){o<<(i?", [":"[");vector<int>s;for(int l:F[i])s.push_back(l2p[l]);sort(s.begin(),s.end());for(int k=0;k<(int)s.size();k++)o<<(k?", ":"")<<s[k];o<<"]";}o<<"]\n";o.close();
  puts("EMBEDDED");exit(0);}
void rec(int k){nodes++;cnt=max(cnt,(long long)k);if(k==10){out();return;}
  int i=ord_[k];
  for(int v=0;v<29;v++)if(!uv[v]){vector<int>und;bool ok=true;
    for(int t=0;t<k&&ok;t++){int j=ord_[t];int l=L[v][m[j]],p=G[i][j];if(l<0){ok=false;break;}
      if(lineOf[p]>=0){if(lineOf[p]!=l)ok=false;}else if(used[l])ok=false;else{lineOf[p]=l;used[l]=1;und.push_back(p);}}
    if(ok){uv[v]=1;m[i]=v;rec(k+1);uv[v]=0;}
    for(int p:und){used[lineOf[p]]=0;lineOf[p]=-1;}}}
int main(int c,char**a){ifstream f(a[1]);int n;f>>n;bl.resize(n);memset(L,-1,sizeof L);
 for(int i=0;i<n;i++){int s;f>>s;bl[i].resize(s);for(int&x:bl[i])f>>x;for(int x:bl[i])for(int y:bl[i])if(x!=y)L[x][y]=i;}
 ifstream h("given.json");string s((istreambuf_iterator<char>(h)),{});for(char&ch:s)if(!isdigit(ch))ch=' ';stringstream ss(s);for(auto&r:g)for(int&x:r)ss>>x;
 int trip[64]={};for(auto&r:g)for(int x:r)trip[x]++;
 for(int i=0;i<10;i++)for(int j=0;j<10;j++)if(i!=j)for(int x:g[i])for(int y:g[j])if(x==y)G[i][j]=x;
 // order maximizing closed triples
 vector<int>best,pm(10);iota(pm.begin(),pm.end(),0);vector<int>bs;
 mt19937 r(1);for(int it=0;it<200000;it++){shuffle(pm.begin(),pm.end(),r);vector<int>sc;int c2=0;for(int k=0;k<10;k++){for(int p=0;p<64;p++)if(trip[p]==3){int q=0;bool me=false;for(int t=0;t<=k;t++)for(int x:g[pm[t]])if(x==p){q++;if(t==k)me=true;}if(q==3&&me)c2++;}sc.push_back(c2);}
  if(bs.empty()||accumulate(sc.begin(),sc.end(),0)>accumulate(bs.begin(),bs.end(),0)){bs=sc;best=pm;}}
 for(int i=0;i<10;i++)ord_[i]=best[i];
 memset(lineOf,-1,sizeof lineOf);rec(0);printf("none nodes %lld maxdepth %lld\n",nodes,cnt);}
