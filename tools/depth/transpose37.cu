// nvcc -std=c++17 -O3 -lineinfo -Xptxas=-v transpose37.cu -o transpose37
// ./transpose37 [rows cols]    (try 35 67, then 2049 4099)
// Single-stream correctness and timing harness. All dimensions are in floats.
#include <cuda_runtime.h>
#include <cstdio>
#include <cstdlib>
#include <algorithm>
#include <vector>
#include <chrono>

void check(cudaError_t status, const char* where) {
    if (status!=cudaSuccess) {
        std::fprintf(stderr,"%s: %s\n",where,cudaGetErrorString(status));
        std::exit(1);
    }
}
#define CUDA(call) check((call),#call)

__global__ void direct(const float* a,float* b,int rows,int cols) {
    int col=32*blockIdx.x+threadIdx.x;
    for(int j=0;j<32;j+=8){
        int row=32*blockIdx.y+threadIdx.y+j;
        if(row<rows && col<cols) b[col*rows+row]=a[row*cols+col];
    }
}

template<int pitch>
__global__ void tiled(const float* a,float* b,int rows,int cols) {
    __shared__ float tile[32][pitch];
    int x=threadIdx.x,y=threadIdx.y;
    int r=32*blockIdx.y,c=32*blockIdx.x;
    for(int j=0;j<32;j+=8)
        if(r+y+j<rows && c+x<cols)
            tile[y+j][x]=a[(r+y+j)*cols+c+x];
    __syncthreads();
    for(int j=0;j<32;j+=8)
        if(c+y+j<cols && r+x<rows)
            b[(c+y+j)*rows+r+x]=tile[x][y+j];
}

int main(int argc,char** argv) {
    int rows=argc>1?std::atoi(argv[1]):35;
    int cols=argc>2?std::atoi(argv[2]):67;
    // Stay within int indexing, exact float test IDs, and a small memory budget.
    if(rows<1 || cols<1 || rows>65536 || cols>65536 ||
       static_cast<long long>(rows)*cols>16777216) return 2;
    int n=rows*cols;
    std::vector<float> src(n),dst(n);
    for(int i=0;i<n;i++) src[i]=float(i);
    size_t bytes=n*sizeof(float);
    float *a,*b;
    CUDA(cudaMalloc(&a,bytes));CUDA(cudaMalloc(&b,bytes));
    cudaStream_t s; CUDA(cudaStreamCreateWithFlags(&s,cudaStreamNonBlocking));
    cudaEvent_t begin,end;
    CUDA(cudaEventCreate(&begin)); CUDA(cudaEventCreate(&end));
    CUDA(cudaMemcpyAsync(a,src.data(),bytes,cudaMemcpyHostToDevice,s));
    CUDA(cudaStreamSynchronize(s));
    dim3 grid((cols+31)/32,(rows+31)/32),block(32,8);
    const char* names[]={"direct","tile32","tile33"};
    for(int v=0;v<3;v++){
        auto launch=[&]{
            if(v==0) direct<<<grid,block,0,s>>>(a,b,rows,cols);
            if(v==1) tiled<32><<<grid,block,0,s>>>(a,b,rows,cols);
            if(v==2) tiled<33><<<grid,block,0,s>>>(a,b,rows,cols);
            check(cudaGetLastError(),"immediate launch check");
        };
        CUDA(cudaMemsetAsync(b,0xff,bytes,s));
        CUDA(cudaStreamSynchronize(s));
        using Clock=std::chrono::steady_clock;
        auto t=Clock::now();
        launch();
        check(cudaStreamSynchronize(s),"first completion check");
        double us=std::chrono::duration<double,std::micro>(Clock::now()-t).count();
        CUDA(cudaMemcpy(dst.data(),b,bytes,cudaMemcpyDeviceToHost));
        for(int r=0;r<rows;r++)for(int c=0;c<cols;c++){
            if(dst[c*rows+r]!=src[r*cols+c]){
                std::fprintf(stderr,"%s failed at %d,%d\n",names[v],r,c);
                return 3;
            }
        }
        for(int i=0;i<5;i++) launch();
        CUDA(cudaStreamSynchronize(s));
        std::vector<float> samples;
        for(int i=0;i<21;i++){
            CUDA(cudaEventRecord(begin,s));
            for(int j=0;j<20;j++) launch();
            CUDA(cudaEventRecord(end,s));
            CUDA(cudaEventSynchronize(end));
            float ms;
            CUDA(cudaEventElapsedTime(&ms,begin,end));
            samples.push_back(1000*ms/20);
        }
        std::printf("%s checked %d, first_host_us %.3f, batch_mean_us",names[v],n,us);
        for(float f:samples) std::printf(",%.5f",f);
        std::sort(samples.begin(),samples.end());
        std::printf(",median %.5f,p90 %.5f\n",samples[10],samples[18]);
    }
    CUDA(cudaEventDestroy(begin));CUDA(cudaEventDestroy(end));
    CUDA(cudaStreamDestroy(s));
    CUDA(cudaFree(b)); CUDA(cudaFree(a));
}
