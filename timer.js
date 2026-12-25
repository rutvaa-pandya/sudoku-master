export class GameTimer{
  constructor(onTick){this.onTick=onTick;this.seconds=0;this.interval=null;}
  start(){this.stop();this.interval=setInterval(()=>{this.seconds++;this.onTick(this.seconds);},1000);}
  stop(){if(this.interval!==null)clearInterval(this.interval);this.interval=null;}
  reset(){this.seconds=0;this.onTick(0);}
}
