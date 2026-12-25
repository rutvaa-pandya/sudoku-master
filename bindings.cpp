#include "sudoku_engine.h"
#include <emscripten/bind.h>
using namespace emscripten;
EMSCRIPTEN_BINDINGS(sudoku_master) {
    function("generatePuzzleJson", optional_override([](const std::string& level) {
        return sudoku::toJson(sudoku::generatePuzzle(sudoku::difficultyFromString(level)));
    }));
}
