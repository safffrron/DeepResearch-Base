// clang++ -std=c++17 -O3 -ffast-math memory35.cpp -o memory35
// ./memory35 > local.csv
// One thread. Output columns describe elapsed time, not hardware counters.
#include <algorithm>
#include <array>
#include <chrono>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <numeric>
#include <random>
#include <vector>

constexpr std::size_t bytes=128u<<20;
constexpr int n=bytes/128, m=bytes/sizeof(float);
struct alignas(128) Line { uint32_t next; float x; };
static_assert(sizeof(Line)==128);
using Index=std::vector<uint32_t>;
volatile double sink;

template<int k>
__attribute__((noinline)) float walk(const Line* a,const Index& order) {
    std::array<uint32_t,k> pos;
    std::array<float,k> sums{};
    for(int j=0;j<k;j++) pos[j]=order[j*(n/k)];
    for(int i=0;i<n/k;i++) {
        #pragma clang loop unroll(full)
        for(int j=0;j<k;j++){
            const auto& p=a[pos[j]];
            sums[j]+=p.x*p.x;
            pos[j]=p.next;
        }
    }
    for(int j=0;j<k;j++) if(pos[j]!=order[((j+1)%k)*(n/k)]) std::abort();
    return std::accumulate(sums.begin(),sums.end(),0.f);
}
__attribute__((noinline)) float sequential(const Line* a) {
    float sum=0;
    for(int i=0;i<n;i++) sum+=a[i].x*a[i].x;
    return sum;
}
__attribute__((noinline)) float dense(const float* x){
    float sum=0;
    for(int i=0;i<m;i++) sum+=x[i]*x[i];
    return sum;
}
__attribute__((noinline)) void scale(float* __restrict z,const float* __restrict x){
    for(int i=0;i<m;i++) z[i]=1.25f*x[i];
}
__attribute__((noinline)) void triad(float* __restrict z,const float* __restrict x,const float* __restrict y){
    for(int i=0;i<m;i++) z[i]=x[i]+1.25f*y[i];
}
template<class Work> void time_one(const char* label,int trial,Work f){
    using clock=std::chrono::steady_clock;
    auto start=clock::now();
    f();
    // Keep the full stores visible to the compiler before ending the timed region.
    asm volatile("" ::: "memory");
    auto ns=std::chrono::duration_cast<std::chrono::nanoseconds>(clock::now()-start).count();
    if(trial)std::printf("%s,%d,%lld\n",label,trial,(long long)ns);
}
int main(){
    std::puts("kernel,trial,ns");
    // Rotate the starting kernel within each group, omitting trial zero.
    {
        std::vector<float> x(m),y(m),z(m);
        for(int i=0;i<m;i++){
            x[i]=float(i%16)/16;
            y[i]=float(i%32)/32;
            z[i]=1;
        }
        for(int t=0;t<=9;t++)for(int j=0;j<3;j++){
            switch((j+t)%3){
              case 0: time_one("dense",t,[&]{sink=dense(x.data());});break;
              case 1: time_one("scale",t,[&]{scale(z.data(),x.data());});break;
              case 2: time_one("triad",t,[&]{triad(z.data(),x.data(),y.data());});break;
            }
            sink=z[(t+1)*7123];
        }
    }
    {
        std::vector<Line> a(n);
        Index order(n);
        std::iota(order.begin(),order.end(),0u);
        std::mt19937 gen(173);
        std::shuffle(order.begin(),order.end(),gen);
        for(int i=0;i<n;i++){
            a[order[i]].next=order[(i+1)%n];
            a[i].x=float(1+(i%4));
        }
        for(int t=0;t<=9;t++)for(int j=0;j<6;j++){
            auto run=[&](auto f){
                float sum=f();
                if(sum!=7.5f*n)std::abort();
                sink=sum;
            };
            switch((j+t)%6){
              case 0: time_one("linear",t,[&]{run([&]{return sequential(a.data());});});break;
              case 1: time_one("ring1",t,[&]{run([&]{return walk<1>(a.data(),order);});});break;
              case 2: time_one("ring2",t,[&]{run([&]{return walk<2>(a.data(),order);});});break;
              case 3: time_one("ring4",t,[&]{run([&]{return walk<4>(a.data(),order);});});break;
              case 4: time_one("ring8",t,[&]{run([&]{return walk<8>(a.data(),order);});});break;
              case 5: time_one("ring16",t,[&]{run([&]{return walk<16>(a.data(),order);});});break;
            }
        }
    }
}
