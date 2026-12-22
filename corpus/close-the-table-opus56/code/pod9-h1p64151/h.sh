grep -o -m1 -E 'avx512_vpopcntdq|avx512f' /proc/cpuinfo | sort | uniq -c; grep -m1 'model name' /proc/cpuinfo
sed 's|if(s<bs)bs=s,be=e;}\n if(be<0)return false; vector|&|; s|double s=1;for(int t=0;t<need\[e\];t++)s\*=double(c-t)/(t+1);|double s=1;if(HH==0){for(int t=0;t<need[e];t++)s*=double(c-t)/(t+1);} else if(HH==1) s=c-need[e]+1; else if(HH==2){for(int t=0;t<need[e];t++)s*=double(c-t)/(t+1); s=pow(s,1.0/need[e]);} else if(HH==3){s=(c+.0)/need[e];} else s=pow(c-need[e]+1.0,1)*pow(0.9,need[e]);|; s|^int FD=5;|int FD=5,HH=0;|; s|if(c>3){|if(c>4)HH=atoi(v[4]); if(c>3){|' cg.cpp > ch.cpp
g++ -O3 -march=native -o ch ch.cpp
for h in 0 1 2 3 4; do echo H $h; timeout 40 ./ch 0 0 20000 $h | grep -E 'time| d'; done
