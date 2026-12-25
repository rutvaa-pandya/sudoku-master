let modulePromise;
export async function loadSudokuEngine(){
  if(!modulePromise){
    modulePromise=import("../wasm/sudoku_engine.js").then(({default:createModule})=>createModule())
      .catch(error=>{modulePromise=null;throw new Error("WebAssembly engine not found. Build it using the Emscripten instructions in README.md. "+error.message);});
  }
  return modulePromise;
}
export async function generatePuzzle(level){
  const module=await loadSudokuEngine();
  return JSON.parse(module.generatePuzzleJson(level));
}
