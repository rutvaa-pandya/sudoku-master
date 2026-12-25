#include "sudoku_engine.h"
#include <cassert>
#include <iostream>
int main(){
    using namespace sudoku;
    Board empty{};assert(isValidBoard(empty));assert(countSolutions(empty,2)==2);
    Board bad{};bad[0][0]=4;bad[0][1]=4;assert(!isValidBoard(bad));
    for(auto d:{Difficulty::Easy,Difficulty::Medium,Difficulty::Hard,Difficulty::Expert}){
        auto p=generatePuzzle(d);assert(isValidBoard(p.puzzle));assert(isValidBoard(p.solution));
        assert(countSolutions(p.puzzle,2)==1);Board solved=p.puzzle;assert(solve(solved));assert(solved==p.solution);
    }
    std::cout<<"All Sudoku engine tests passed.\\n";
}
