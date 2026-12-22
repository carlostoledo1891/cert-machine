s=open('ck.cpp').read()
a=s.index(' int R=0x7fff'); b=s.index('  int N=K.size();W=')
s=s[:a]+r'''
 struct Cf{u F;int g;}; vector<Cf> cf;
 for(int g=0;g<64;g++){ if(d[g]>3||(D[g]&(1|1<<9)))continue;
  vector<int> el; for(int e=0;e<64;e++)if(e!=g&&e!=50&&!(D[e]&(1|1<<9))&&!(D[e]&D[50]&~D[g]))el.push_back(e);
  vector<int> pick; function<void(int,int,int)> go=[&](int i,int one,int two){ // one: covered>=1, two: covered 2
    if(pick.size()==5){ if((one|1|1<<9)==0x7fff&&two==D[g]){u F=0;for(int e:pick)F|=1ull<<e;cf.push_back({F,g});}return;}
    for(int k=i;k<(int)el.size();k++){int x=D[el[k]]; if(x&two)continue; if((x&one)&~D[g])continue; pick.push_back(el[k]);go(k+1,one|x,two|(x&one));pick.pop_back();}};
  go(0,D[50],0);}
 printf("configs %zu\n",cf.size());fflush(stdout); if(c>2)return 0;
 for(size_t q=part;q<cf.size();q+=2){u F=cf[q].F;int ms=cf[q].g; u full=0;for(int e=0;e<64;e++){need[e]=4-d[e]+(F>>e&1)-(e==ms);if(e==50)need[e]=0;if(!need[e])full|=1ull<<e;}
  K.clear(); for(u s:K0)if(!(s&full)&&__builtin_popcountll(s&F)==1+(int)(s>>ms&1))K.push_back(s); int nx=K.size(); if(!nx)continue;
'''+s[b:]
open('cb.cpp','w').write(s)
