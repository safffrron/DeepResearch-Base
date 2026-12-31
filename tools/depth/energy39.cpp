// macOS, Apple Silicon. clang++ -std=c++17 -O3 -ffast-math energy39.cpp -o energy39
// ./energy39 > local.csv    No system-wide sampler, reads only this process.
#include <sys/resource.h>
#include <libproc.h>
#include <unistd.h>
#include <chrono>
#include <cmath>
#include <cstdlib>
#include <cstdint>
#include <cstdio>
#include <random>
#include <algorithm>

using Clock=std::chrono::steady_clock;
using U64=unsigned long long;
constexpr int N=128,K=490,P=512,G=32;
struct Group { float scale; uint8_t payload[16]; };
static_assert(sizeof(Group)==20);
alignas(64) Group packed[N][P/G];
alignas(64) float full[N][P],scratch[N][P],inputs[N][P];

U64 energy(){
    rusage_info_v6 info{};
    if(proc_pid_rusage(getpid(),RUSAGE_INFO_V6,(rusage_info_t*)&info)||!info.ri_energy_nj){
        std::fprintf(stderr,"Process energy unavailable\n");std::exit(1);
    }
    return info.ri_energy_nj;
}
__attribute__((noinline)) int dense(const float a[][P],const float* x){
    int label=0;
    float best=-1e9f;
    for(int r=0;r<N;r++){
        float s=0;
        for(int i=0;i<P;i++)s+=a[r][i]*x[i];
        if(s>best){label=r;best=s;}
    }
    return label;
}
__attribute__((noinline)) void expand(){
    for(int r=0;r<N;r++)for(int g=0;g<P/G;g++){
        const Group& a=packed[r][g];
        for(int i=0;i<16;i++){
            int b=a.payload[i];
            scratch[r][g*G+2*i]=((b&15)-7)*a.scale;
            scratch[r][g*G+2*i+1]=((b>>4)-7)*a.scale;
        }
    }
}
__attribute__((noinline)) int fused(const float* x){
    int label=0; float best=-1e9f;
    for(int r=0;r<N;r++){
        float s=0;
        for(int g=0;g<P/G;g++){
            const Group& a=packed[r][g];
            float v=0;
            for(int i=0;i<16;i++){
                int b=a.payload[i];
                v+=((b&15)-7)*x[g*G+2*i]+((b>>4)-7)*x[g*G+2*i+1];
            }
            s+=v*a.scale;
        }
        if(s>best){label=r;best=s;}
    }
    return label;
}
int infer(int mode,int row){
    if(mode==1){expand();return dense(scratch,inputs[row]);}
    return mode==0?dense(full,inputs[row]):fused(inputs[row]);
}
int main(){
    std::mt19937 rng(390);
    for(int r=0;r<N;r++)for(int g=0;g<P/G;g++){
        auto& a=packed[r][g];
        a.scale=((r+g)%2?1.f:2.f)/8;
        for(int j=0;j<G;j++){
            const int i=g*G+j;
            int v=i<K?int(rng()%15)-7:0;
            full[r][i]=a.scale*v;
            inputs[r][i]=i<K?full[r][i]+(int(rng()%9)-4)*.125f:0;
            a.payload[j/2]|=(v+7)<<(4*(j%2));
        }
    }
    expand();
    for(int i=0;i<N;i++){
        for(int j=0;j<P;j++)if(full[i][j]!=scratch[i][j])return 2;
        for(int mode=0;mode<3;mode++)if(infer(mode,i)!=i)return 3;
    }
    const char* names[]={"dense","expand","fused"};
    std::puts("block,method,completed,correct,start_nj,end_nj,ns");
    for(int block=0;block<=12;block++){
        for(int j=0;j<3;j++){
            // Rotate order and reverse it every three blocks.
            int mode=(block+(block/3%2?2*j:j))%3;
            int hits=0,n=0;
            auto start=Clock::now(),now=start;
            auto a=energy();
            do{
                for(int row=0;row<N;row++){
                    asm volatile("" ::: "memory");
                    hits+=infer(mode,row)==row;
                }
                n+=N;
                now=Clock::now();
            }while(std::chrono::duration<double>(now-start).count()<.5);
            auto b=energy();
            if(b<=a||hits!=n)return 4;
            if(block) std::printf("%d,%s,%d,%d,%llu,%llu,%lld\n",block,names[mode],n,hits,a,b,
                (long long)std::chrono::duration_cast<std::chrono::nanoseconds>(now-start).count());
        }
    }
}
