s=open('cf.cpp').read()
a=s.index('bool dfs('); b=s.index('int main(')
new=r'''
int FD=5; double est[16],szs[16]; int cntd[16]; int probe=0; mt19937 rg(5); long long filt=0;
bool prune(BS&a){ // returns false if dead
 bool full=(int)ch.size()<FD;
 while(1){
 vector<int> ne; 
 for(int e=0;e<64;e++) if(need[e]>0) ne.push_back(e);
 // compress active words
 vector<int> aw; for(int i=0;i<W;i++) if(a[i]) aw.push_back(i);
 for(int e:ne){int c=0;for(int i:aw)c+=__builtin_popcountll(a[i]&El[e][i]);if(c<need[e])return false;}
 if(!full) return true;
 int rem=0; vector<u> t(aw.size());
 for(int i:aw){u w=a[i];while(w){int b=__builtin_ctzll(w);w&=w-1;int c=i*64+b; const u*Ac=A[c].data();
   // exclude candidates using elements finished by c
   u sat=0; for(int e:ne) if(need[e]==1&&(K[c]>>e&1)) sat|=1ull<<e;
   for(size_t k=0;k<aw.size();k++)t[k]=a[aw[k]]&Ac[aw[k]];
   for(u z=sat;z;z&=z-1){const u*E=El[__builtin_ctzll(z)].data();for(size_t k=0;k<aw.size();k++)t[k]&=~E[aw[k]];}
   bool ok=true; for(int e:ne){int r=need[e]-(K[c]>>e&1); if(r<=0)continue; int q=0;const u*E=El[e].data();for(size_t k=0;k<aw.size();k++){q+=__builtin_popcountll(t[k]&E[aw[k]]);if(q>=r)break;} if(q<r){ok=false;break;}}
   if(!ok){a[i]&=~(1ull<<b);rem++;}}}
 filt+=rem; if(!rem) return true;}
}
bool dfs(BS a,double mult=1){ nodes++; bestd=max(bestd,ch.size()); if(ch.size()==14){out();return true;}
 for(int e=0;e<64;e++)if(need[e]==0){const u*E=El[e].data();for(int i=0;i<W;i++)a[i]&=~E[i];}
 if(!prune(a)) return false;
 if(probe){int k=ch.size();est[k]+=mult;cntd[k]++;for(u w:a)szs[k]+=__builtin_popcountll(w);}
 int be=-1;double bs=1e300;
 for(int e=0;e<64;e++) if(need[e]>0){int c=0;const u*E=El[e].data();for(int i=0;i<W;i++)c+=__builtin_popcountll(a[i]&E[i]); double s=1;for(int t=0;t<need[e];t++)s*=double(c-t)/(t+1); if(s<bs)bs=s,be=e;}
 if(be<0)return false; vector<int> L; for(int i=0;i<W;i++){u w=a[i]&El[be][i];while(w){L.push_back(i*64+__builtin_ctzll(w));w&=w-1;}}
 int nd=need[be]; BS na(W); int nc=(int)L.size()-nd+1; int pick=probe?rg()%nc:-1;
 for(int q=0;q<nc;q++){int c=L[q]; a[c/64]&=~(1ull<<(c%64)); if(pick>=0&&q!=pick)continue;
   for(int j=0;j<W;j++)na[j]=a[j]&A[c][j];
   u s=K[c]; ch.push_back(s); for(u t=s;t;t&=t-1)need[__builtin_ctzll(t)]--;
   bool r=dfs(na,mult*nc); for(u t=s;t;t&=t-1)need[__builtin_ctzll(t)]++; ch.pop_back(); if(r)return true;
   if(!probe&&ch.empty()){printf("   top %d/%d nodes %lld\n",q+1,nc,nodes);fflush(stdout);}}
 return false;}
'''
s=s[:a]+new+s[b:]
s=s.replace('nodes=0;bestd=0;bool r=dfs(a);','''nodes=0;bestd=0; 
  if(c>2){FD=atoi(v[2]);} if(FD>0){int f0=FD;FD=1;auto t0=clock();bool k=prune(a);printf(" root filter alive %d removed %lld t %.1f\\n",k,filt,(clock()-t0)/1e6);FD=f0;if(!k){puts("  dead");continue;}}
  if(c>3){probe=1;int P=atoi(v[3]);auto t0=clock();for(int i=0;i<P;i++)if(dfs(a))return 0;printf(" time/probe %.4f\\n",(clock()-t0)/1e6/P);for(int k=0;k<14;k++)if(cntd[k])printf(" d%d est %.3g avgsz %.1f\\n",k,est[k]/P,szs[k]/cntd[k]);return 0;}
  bool r=dfs(a);''')
open('cg.cpp','w').write(s)
