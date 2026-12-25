#pragma once
#include <array>
#include <string>
namespace sudoku {
using Board = std::array<std::array<int, 9>, 9>;
enum class Difficulty { Easy, Medium, Hard, Expert };
struct Puzzle { Board puzzle{}; Board solution{}; Difficulty difficulty{Difficulty::Easy}; int clues{0}; };
bool isValidPlacement(const Board&, int row, int col, int value);
bool isValidBoard(const Board&);
bool solve(Board&);
int countSolutions(Board, int limit = 2);
Puzzle generatePuzzle(Difficulty);
std::string toJson(const Puzzle&);
Difficulty difficultyFromString(const std::string&);
}
