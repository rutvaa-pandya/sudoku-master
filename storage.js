const KEY="sudoku-master-v1";
const defaults={played:0,completed:0,hints:0,bestTimes:{easy:null,medium:null,hard:null,expert:null},settings:{conflicts:true,checkMistakes:true,autoRemoveNotes:true}};
export function loadData(){
  try{const saved=JSON.parse(localStorage.getItem(KEY));return {...defaults,...saved,bestTimes:{...defaults.bestTimes,...(saved?.bestTimes||{})},settings:{...defaults.settings,...(saved?.settings||{})}};}
  catch{return JSON.parse(JSON.stringify(defaults));}
}
export function saveData(data){localStorage.setItem(KEY,JSON.stringify(data));}
export function resetData(){localStorage.removeItem(KEY);return loadData();}
