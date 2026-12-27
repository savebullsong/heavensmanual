// 진짜 규칙대로 싸움을 굴린다: 한 마리씩 연달아 (쉬지 않고) 몇 마리까지 / 셋이 한꺼번에일 때 이길 확률
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <stdint.h>
static uint64_t s=88172645463325252ULL; static inline double U(){s^=s<<13;s^=s>>7;s^=s<<17;return (s>>11)*(1.0/9007199254740992.0);}
// 인자: 내 한대 · 간격 · 치명 · 명중 · 체력 | 몹 체력 · 한대 · 간격 · 명중보너스 · 회피 · 방어 | 내AC · 최소명중 · 받는배수 · 몇마리동시 · 판수
int main(int c,char**v){ double a[17]; while(1){ for(int i=0;i<16;i++) if(scanf("%lf",&a[i])!=1) return 0; int pk=(int)a[14],N=(int)a[15]; double kills=0,win=0,left=0;
 for(int n=0;n<N;n++){ double hp=a[4]; int k=0; int first=1; while(hp>0&&k<400){ double mh[8],mt[8]; double ml[8]; int alive=pk; for(int i=0;i<pk;i++){int el=U()<2./3; mh[i]=a[5]*(el?1.9:1); ml[i]=a[6]*(el?1.5:1)*(.8+.4*U()); mt[i]=a[7]*U();} double t=0,me=0; int cur=0; double hp0=hp;
   while(alive&&hp>0){ double nt=me; int who=-1; for(int i=cur;i<pk;i++) if(mh[i]>0&&mt[i]<nt){nt=mt[i];who=i;} t=nt; if(who<0){ int r=1+(int)(U()*20); if(r!=1&&(r==20||r+a[3]>=a[9])){ double d=a[0]*(.9+.2*U()); if(U()<a[2]) d*=2; d=d*d/(d+a[10]); mh[cur]-=d; if(mh[cur]<=0){alive--;k++;while(cur<pk&&mh[cur]<=0)cur++;} } me+=a[1]; }
     else { double h=(21-(a[11]-a[8]))/20; if(h<a[12])h=a[12]; if(h>.95)h=.95; if(U()<h){ double d=ml[who]*a[13]; if(U()<.05)d*=2; hp-=d<1?1:d; } mt[who]+=a[7]; } }
   if(first){ if(hp>0){win++; left+=hp/a[4];} first=0; } } kills+=k; }
 printf("%.2f %.3f %.3f\n",kills/N,win/N,win>0?left/win:0); fflush(stdout);} }
