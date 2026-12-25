export function bindNumberPad(element,onNumber,onErase){element.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.number)onNumber(Number(b.dataset.number));if(b.dataset.action==="erase")onErase();});}
export function bindKeyboard(onNumber,onErase,onUndo,onHint,onMove){
  window.addEventListener("keydown",e=>{
    if(e.target.matches("input,select,textarea"))return;
    if(/^[1-9]$/.test(e.key)){e.preventDefault();onNumber(Number(e.key));}
    else if(["Backspace","Delete","0"].includes(e.key)){e.preventDefault();onErase();}
    else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="z"){e.preventDefault();onUndo();}
    else if(e.key.toLowerCase()==="h")onHint();
    else if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.key)){e.preventDefault();onMove(e.key);}
  });
}
