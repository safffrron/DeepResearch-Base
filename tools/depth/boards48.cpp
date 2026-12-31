// c++ -std=c++20 -O3 boards48.cpp -o boards48 && ./boards48
// Square grid, side neighbours, n seeds. No quotient by board symmetries.
#include <bit>
#include <cstdint>
#include <iostream>
#include <vector>

using Mask = std::uint64_t;

struct Counter {
    int n, rowMask;
    Mask board, left = 0, right;
    std::vector<int> after[256];
    Mask tried = 0, full = 0;

    explicit Counter(int side) : n(side), rowMask((1 << n) - 1) {
        board = n == 8 ? ~Mask(0) : (Mask(1) << (n*n)) - 1;
        for(int i = 0; i < n; ++i) left |= Mask(1) << (i*n);
        right = left << (n-1);
        // A dummy empty first row also excludes an empty top edge.
        for(int prev = 0; prev <= rowMask; ++prev)
            for(int r = 0; r <= rowMask; ++r)
                if((prev || r) && !(prev & r) && !(r & (r >> 1)))
                    after[prev].push_back(r);
    }

    Mask closure(Mask s) const {
        while(true) {
            const Mask a = (s & ~right) << 1, b = (s & ~left) >> 1;
            const Mask c = s << n, d = s >> n;
            // Two horizontal, two vertical, or at least one of each.
            const Mask hits = (a & b) | (c & d) | ((a | b) & (c | d));
            const Mask next = s | (hits & board);
            if(next == s) return s;
            s = next;
        }
    }

    void visit(int i, int prev, int remaining, int columns, Mask seeds) {
        if(i == n) {
            if(remaining || !prev || !(columns & 1) || !(columns & (1 << (n-1)))) return;
            const int missing = rowMask ^ columns;
            if(missing & (missing >> 1)) return;
            ++tried;
            full += closure(seeds) == board;
            return;
        }
        for(int r : after[prev]) {
            const int rest = remaining - std::popcount(unsigned(r));
            // In the n-i-1 rows left, no adjacent empty pair and the last
            // row must be nonempty. They need at least ceil((n-i-1)/2) seeds.
            if(rest < (n-i)/2 || (i == n-1 && rest)) continue;
            visit(i+1, r, rest, columns | r, seeds | (Mask(r) << (i*n)));
        }
    }
};

int main() {
    std::cout << "n,candidates,full\n";
    for(int n=2; n<=8; ++n) {
        Counter test(n);
        test.visit(0,0,n,0,0);
        std::cout << n << ',' << test.tried << ',' << test.full << std::endl;
    }
}
