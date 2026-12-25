#include "sudoku_engine.h"
#include <algorithm>
#include <numeric>
#include <random>
#include <stdexcept>
namespace sudoku {
namespace {
std::mt19937& rng() { static std::mt19937 g(std::random_device{}()); return g; }
bool findEmpty(const Board& b, int& br, int& bc) {
    int best = 10; bool found = false;
    for (int r=0;r<9;++r) for (int c=0;c<9;++c) if (!b[r][c]) {
        int n=0; for(int v=1;v<=9;++v) if(isValidPlacement(b,r,c,v)) ++n;
        if(n<best){best=n;br=r;bc=c;found=true;if(n<=1)return true;}
    }
    return found;
}
bool fill(Board& b) {
    int r=-1,c=-1; if(!findEmpty(b,r,c)) return true;
    std::array<int,9> nums{1,2,3,4,5,6,7,8,9};
    std::shuffle(nums.begin(),nums.end(),rng());
    for(int v:nums) if(isValidPlacement(b,r,c,v)){b[r][c]=v;if(fill(b))return true;b[r][c]=0;}
    return false;
}
int countRecursive(Board& b,int limit) {
    int r=-1,c=-1; if(!findEmpty(b,r,c)) return 1;
    int total=0;
    for(int v=1;v<=9;++v) if(isValidPlacement(b,r,c,v)){
        b[r][c]=v; total+=countRecursive(b,limit-total); b[r][c]=0;
        if(total>=limit)return total;
    }
    return total;
}
int target(Difficulty d){switch(d){case Difficulty::Easy:return 40;case Difficulty::Medium:return 34;case Difficulty::Hard:return 29;case Difficulty::Expert:return 25;}return 40;}
const char* name(Difficulty d){switch(d){case Difficulty::Easy:return "easy";case Difficulty::Medium:return "medium";case Difficulty::Hard:return "hard";case Difficulty::Expert:return "expert";}return "easy";}
}
bool isValidPlacement(const Board& b,int r,int c,int v){
    if(r<0||r>8||c<0||c>8||v<1||v>9)return false;
    for(int i=0;i<9;++i){if(i!=c&&b[r][i]==v)return false;if(i!=r&&b[i][c]==v)return false;}
    int sr=(r/3)*3,sc=(c/3)*3;
    for(int y=sr;y<sr+3;++y)for(int x=sc;x<sc+3;++x)if((y!=r||x!=c)&&b[y][x]==v)return false;
    return true;
}
bool isValidBoard(const Board& b){
    for(int r=0;r<9;++r)for(int c=0;c<9;++c){int v=b[r][c];if(v<0||v>9)return false;if(v&&!isValidPlacement(b,r,c,v))return false;}
    return true;
}
bool solve(Board& b){
    if(!isValidBoard(b))return false;
    int r=-1,c=-1;if(!findEmpty(b,r,c))return true;
    for(int v=1;v<=9;++v)if(isValidPlacement(b,r,c,v)){b[r][c]=v;if(solve(b))return true;b[r][c]=0;}
    return false;
}
int countSolutions(Board b,int limit){if(limit<=0||!isValidBoard(b))return 0;return countRecursive(b,limit);}
Puzzle generatePuzzle(Difficulty d){
    Board solution{};if(!fill(solution))throw std::runtime_error("Sudoku generation failed.");
    Board puzzle=solution;std::array<int,81> positions{};std::iota(positions.begin(),positions.end(),0);
    std::shuffle(positions.begin(),positions.end(),rng());int clues=81;
    for(int p:positions){if(clues<=target(d))break;int r=p/9,c=p%9,saved=puzzle[r][c];puzzle[r][c]=0;
        if(countSolutions(puzzle,2)==1)--clues;else puzzle[r][c]=saved;
    }
    return Puzzle{puzzle,solution,d,clues};
}
Difficulty difficultyFromString(const std::string& s){
    if(s=="medium")return Difficulty::Medium;if(s=="hard")return Difficulty::Hard;if(s=="expert")return Difficulty::Expert;return Difficulty::Easy;
}
std::string toJson(const Puzzle& p){
    auto board=[](const Board& b){std::string s="[";for(int r=0;r<9;++r){if(r)s+=",";s+="[";for(int c=0;c<9;++c){if(c)s+=",";s+=std::to_string(b[r][c]);}s+="]";}return s+"]";};
    return std::string("{\"puzzle\":")+board(p.puzzle)+",\"solution\":"+board(p.solution)+",\"difficulty\":\""+name(p.difficulty)+"\",\"clues\":"+std::to_string(p.clues)+"}";
}
}
