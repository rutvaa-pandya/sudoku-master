export class SudokuBoard{
  constructor(element,handlers){this.element=element;this.handlers=handlers;this.cells=[];this.render();}
  render(){
    this.element.innerHTML="";this.cells=[];
    for(let r=0;r<9;r++)for(let c=0;c<9;c++){
      const cell=document.createElement("button");cell.type="button";cell.className="cell";cell.setAttribute("role","gridcell");
      cell.addEventListener("click",()=>this.handlers.onSelect(r,c));this.element.appendChild(cell);this.cells.push(cell);
    }
  }
  update(s){
    const selectedValue=s.selected?s.values[s.selected.row][s.selected.col]:0;
    this.cells.forEach((cell,i)=>{
      const r=Math.floor(i/9),c=i%9,v=s.values[r][c],given=s.puzzle[r][c]!==0;
      const selected=s.selected&&s.selected.row===r&&s.selected.col===c;
      const related=s.selected&&(s.selected.row===r||s.selected.col===c||(Math.floor(s.selected.row/3)===Math.floor(r/3)&&Math.floor(s.selected.col/3)===Math.floor(c/3)));
      const conflict=s.settings.conflicts&&v!==0&&this.conflict(s.values,r,c);
      const wrong=!given&&v!==0&&v!==s.solution[r][c];
      cell.className="cell";if(given)cell.classList.add("given");if(related)cell.classList.add("related");
      if(selectedValue&&v===selectedValue)cell.classList.add("same-number");if(selected)cell.classList.add("selected");
      if(conflict||wrong&&s.settings.checkMistakes)cell.classList.add("conflict");
      cell.innerHTML="";
      if(v)cell.textContent=v;
      else if(s.notes[r][c].size){const grid=document.createElement("span");grid.className="notes";for(let n=1;n<=9;n++){const x=document.createElement("span");x.textContent=s.notes[r][c].has(n)?n:"";grid.appendChild(x);}cell.appendChild(grid);}
      cell.setAttribute("aria-label",`Row ${r+1}, column ${c+1}, ${v||"empty"}${given?", fixed clue":""}`);
    });
  }
  conflict(b,r,c){
    const v=b[r][c];if(!v)return false;
    for(let i=0;i<9;i++){if(i!==c&&b[r][i]===v)return true;if(i!==r&&b[i][c]===v)return true;}
    const sr=Math.floor(r/3)*3,sc=Math.floor(c/3)*3;
    for(let y=sr;y<sr+3;y++)for(let x=sc;x<sc+3;x++)if((y!==r||x!==c)&&b[y][x]===v)return true;
    return false;
  }
}
