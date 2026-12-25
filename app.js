import{SudokuBoard}from"./board.js";import{SudokuGame}from"./game.js";import{GameTimer}from"./timer.js";import{bindNumberPad,bindKeyboard}from"./controls.js";import{loadData,saveData,resetData}from"./storage.js";
const $=s=>document.querySelector(s),data=loadData(),toastEl=$("#toast");let toastTimer,currentState=null;
const fmt=s=>`${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`;
function toast(msg){toastEl.textContent=msg;toastEl.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toastEl.classList.remove("show"),2700);}
function persist(){saveData(data);updateStats();}
const timer=new GameTimer(s=>$("#timer").textContent=fmt(s));
const board=new SudokuBoard($("#sudoku-board"),{onSelect:(r,c)=>game.select(r,c)});
const game=new SudokuGame({data,onToast:toast,onChange:({state,loading,notesMode})=>{
  if(loading!==undefined){$("#new-game").disabled=loading;$("#new-game").textContent=loading?"Generating…":"＋ New game";$("#engine-status").textContent=loading?"Generating a fresh puzzle…":"Engine ready";}
  if(state){currentState=state;board.update(state);$("#mistakes").textContent=state.mistakes;$("#hints-used").textContent=state.hints;$("#difficulty-label").textContent=state.difficulty[0].toUpperCase()+state.difficulty.slice(1);$("#notes-toggle").setAttribute("aria-pressed",String(state.notesMode));updateProgress(state);persist();}
  if(notesMode!==undefined){$("#notes-toggle").setAttribute("aria-pressed",String(notesMode));toast(notesMode?"Notes mode enabled.":"Notes mode disabled.");}
},onWin:result=>{
  timer.stop();const old=data.bestTimes[result.difficulty];if(old===null||timer.seconds<old)data.bestTimes[result.difficulty]=timer.seconds;
  persist();$("#win-summary").textContent=`${fmt(timer.seconds)} · ${result.mistakes} mistakes · ${result.hints} hints used.`;$("#win-dialog").showModal();$("#encouragement").textContent="Puzzle completed. Excellent focus!";
}});
function updateProgress(s){const filled=s.values.flat().filter(Boolean).length,p=Math.round(filled/81*100);$("#progress-label").textContent=`${filled} of 81 filled` ;$("#progress-bar").style.width=`${p}%`;$("#encouragement").textContent=p>75?"You're making great progress.":"Every number brings you closer.";}
function updateStats(){ $("#stat-played").textContent=data.played;$("#stat-completed").textContent=data.completed;$("#stat-hints").textContent=data.hints;const best=Object.values(data.bestTimes).filter(x=>x!==null);$("#stat-best").textContent=best.length?fmt(Math.min(...best)):"—";}
async function newGame(){timer.stop();timer.reset();try{await game.newGame($("#difficulty").value);timer.start();$("#status-dot").classList.add("ready");}catch(e){$("#engine-status").textContent="Engine needs building";toast(e.message);}}
function move(key){if(!currentState?.selected)return;const{row,col}=currentState.selected,d={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[key];game.select((row+d[0]+9)%9,(col+d[1]+9)%9);}
bindNumberPad($("#number-pad"),v=>game.enter(v),()=>game.erase());
bindKeyboard(v=>game.enter(v),()=>game.erase(),()=>game.undo(),()=>game.hint(),move);
$("#new-game").addEventListener("click",newGame);$("#difficulty").addEventListener("change",newGame);
$("#win-new-game").addEventListener("click",()=>{$("#win-dialog").close();newGame();});
$("#notes-toggle").addEventListener("click",()=>game.toggleNotes());$("#hint-button").addEventListener("click",()=>game.hint());$("#undo-button").addEventListener("click",()=>game.undo());$("#erase-button").addEventListener("click",()=>game.erase());
$("#stats-open").addEventListener("click",()=>{updateStats();$("#stats-dialog").showModal();});$("#settings-open").addEventListener("click",()=>$("#settings-dialog").showModal());
document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>$("#"+b.dataset.close).close()));
const settingIds={"setting-conflicts":"conflicts","setting-mistakes":"checkMistakes","setting-auto-notes":"autoRemoveNotes"};
for(const[id,key]of Object.entries(settingIds)){const input=$("#"+id);input.checked=data.settings[key];input.addEventListener("change",()=>{data.settings[key]=input.checked;persist();if(currentState){currentState.settings=data.settings;board.update(currentState);}});}
$("#reset-stats").addEventListener("click",()=>{Object.assign(data,resetData());persist();toast("Statistics reset.");});
updateStats();newGame();
