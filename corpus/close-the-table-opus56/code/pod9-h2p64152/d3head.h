#include <immintrin.h>
typedef unsigned long long u;
static inline int filt(const u*A,int a,u z,u c,int w,u*o){
 __m512i Z=_mm512_set1_epi64(z),C=_mm512_set1_epi64(c),W=_mm512_set1_epi64(w);int n=0;
 for(int i=0;i<a;i+=8){__m512i x=_mm512_loadu_si512(A+i);__mmask8 k=a-i>=8?0xff:(1<<(a-i))-1;
  k=_mm512_mask_testn_epi64_mask(k,x,Z);k=_mm512_mask_cmpeq_epi64_mask(k,_mm512_popcnt_epi64(_mm512_and_si512(x,C)),W);
  _mm512_storeu_si512(o+n,_mm512_maskz_compress_epi64(k,x));n+=__builtin_popcount(k);}
 return n;}
static inline void vadd(__m512i*P,const u*A,int a){
 for(int i=0;i<a;i+=8){__mmask8 k=a-i>=8?0xff:(1<<(a-i))-1;__m512i x=_mm512_maskz_loadu_epi64(k,A+i);
  for(int j=0;_mm512_test_epi64_mask(x,x);j++){__m512i t=_mm512_and_si512(P[j],x);P[j]=_mm512_xor_si512(P[j],x);x=t;}}}
static inline int hsum(__m512i*P,int np,u*pl){ // np planes -> planes
 __m256i a[16];__m256i cy=_mm256_setzero_si256();
 for(int j=0;j<np;j++){__m256i x=_mm512_castsi512_si256(P[j]),y=_mm512_extracti64x4_epi64(P[j],1);
  a[j]=_mm256_ternarylogic_epi64(x,y,cy,0x96);cy=_mm256_ternarylogic_epi64(x,y,cy,0xE8);}a[np]=cy;np++;
 __m128i b[16];__m128i c1=_mm_setzero_si128();
 for(int j=0;j<np;j++){__m128i x=_mm256_castsi256_si128(a[j]),y=_mm256_extracti128_si256(a[j],1);
  b[j]=_mm_ternarylogic_epi64(x,y,c1,0x96);c1=_mm_ternarylogic_epi64(x,y,c1,0xE8);}b[np]=c1;np++;
 u c=0;for(int j=0;j<np;j++){u x=_mm_cvtsi128_si64(b[j]),y=_mm_extract_epi64(b[j],1);pl[j]=x^y^c;c=(x&y)|(c&(x^y));}pl[np]=c;np++;
 while(np&&!pl[np-1])np--;return np;}
