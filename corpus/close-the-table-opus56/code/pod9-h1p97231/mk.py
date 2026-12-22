s=open('clq.cpp').read();i=s.index('void out()');j=s.index('int mxd=0;')
o=s[i:j].replace('for(int v:S){array<int,11>a;for(int i=0;i<11;i++)a[i]=c[v][i];F.push_back(a);}','for(auto&B:S){array<int,11>a;for(int i=0;i<11;i++)a[i]=B[i];F.push_back(a);}')
open('out.h','w').write(o)
