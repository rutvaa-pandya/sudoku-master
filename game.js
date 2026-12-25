import {generatePuzzle} from "./engine.js";
const clone=b=>b.map(row=>[...row]);
const makeNotes=()=>Array.from({length:9},()=>Array.from({length:9},()=>new Set()));
export class SudokuGame{
  constructor({data,onChange,onToast,onWin}){Object.assign(this,{data,onChange,onToast,onWin});this.history=[];this.notesMode=false;this.mistakes=0;this.hints=0;this.completed=false;this.difficulty="medium";this.selected={row:0,col:0};}
  async newGame(difficulty){
    this.difficulty=difficulty;this.completed=false;this.history=[];this.mistakes=0;this.hints=0;this.notesMode=false;this.onChange({loading:true});
    const generated=await generatePuzzle(difficulty);this.puzzle=generated.puzzle;this.solution=generated.solution;this.values=clone(this.puzzle);this.notes=makeNotes();
    this.selected=this.findEditable();this.data.played++;this.emit();this.onChange({loading:false,generated});
    this.onToast(`${difficulty[0].toUpperCase()+difficulty.slice(1)} puzzle ready · ${generated.clues} clues`);
  }
  findEditable(){for(let r=0;r<9;r++)for(let c=0;c<9;c++)if(!this.puzzle[r][c])return{row:r,col:c};return{row:0,col:0};}
  select(row,col){this.selected={row,col};this.emit();}
  snapshot(){this.history.push({values:clone(this.values),notes:this.notes.map(row=>row.map(s=>new Set(s))),mistakes:this.mistakes});if(this.history.length>100)this.history.shift();}
  enter(value){
    if(this.completed||!this.selected)return;const{row,col}=this.selected;if(this.puzzle[row][col]){this.onToast("Original clues cannot be changed.");return;}
    this.snapshot();
    if(this.notesMode){const set=this.notes[row][col];set.has(value)?set.delete(value):set.add(value);this.emit();return;}
    const previous=this.values[row][col];this.values[row][col]=value;this.notes[row][col].clear();
    if(this.data.settings.autoRemoveNotes)this.removePeerNotes(row,col,value);
    if(this.data.settings.checkMistakes&&value&&value!==this.solution[row][col]&&value!==previous){this.mistakes++;this.onToast("That number doesn't match the solution.");}
    this.emit();this.checkWin();
  }
  removePeerNotes(r,c,v){for(let i=0;i<9;i++){this.notes[r][i].delete(v);this.notes[i][c].delete(v);}const sr=Math.floor(r/3)*3,sc=Math.floor(c/3)*3;for(let y=sr;y<sr+3;y++)for(let x=sc;x<sc+3;x++)this.notes[y][x].delete(v);}
  erase(){if(!this.selected||this.completed)return;const{row,col}=this.selected;if(this.puzzle[row][col])return;this.snapshot();this.values[row][col]=0;this.notes[row][col].clear();this.emit();}
  undo(){const p=this.history.pop();if(!p){this.onToast("There are no moves to undo.");return;}this.values=p.values;this.notes=p.notes;this.mistakes=p.mistakes;this.emit();}
  toggleNotes(){this.notesMode=!this.notesMode;this.onChange({notesMode:this.notesMode});}
  hint(){
    if(this.completed)return;let target=this.selected;
    if(!target||this.values[target.row][target.col]!==0||this.puzzle[target.row][target.col]!==0){target=null;for(let r=0;r<9&&!target;r++)for(let c=0;c<9&&!target;c++)if(!this.values[r][c])target={row:r,col:c};}
    if(!target)return;this.selected=target;this.snapshot();this.values[target.row][target.col]=this.solution[target.row][target.col];this.notes[target.row][target.col].clear();this.hints++;this.data.hints++;this.emit();this.onToast("One correct number revealed.");this.checkWin();
  }
  checkWin(){
    if(!this.values.every(row=>row.every(Boolean)))return;
    if(!this.values.every((row,r)=>row.every((v,c)=>v===this.solution[r][c])))return;
    this.completed=true;this.data.completed++;this.onWin({difficulty:this.difficulty,mistakes:this.mistakes,hints:this.hints});
  }
  emit(){this.onChange({state:{puzzle:this.puzzle,solution:this.solution,values:this.values,notes:this.notes,selected:this.selected,settings:this.data.settings,mistakes:this.mistakes,hints:this.hints,difficulty:this.difficulty,notesMode:this.notesMode,completed:this.completed}});}
}
