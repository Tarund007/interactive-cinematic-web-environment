// Public domain: Jc Guan, Storm, Thunderbolts (Wikimedia Commons, Storm_thunderbolts.ogg).
export class Soundscape {
  ctx = new AudioContext()
  master = this.ctx.createGain()
  noise = this.ctx.createBuffer(1,this.ctx.sampleRate*6,this.ctx.sampleRate)
  storm = new Audio('/storm.mp3')
  enabled = false
  timer = 0
  constructor(){
    const c=this.ctx, compressor=c.createDynamicsCompressor()
    compressor.threshold.value=-15; compressor.ratio.value=4
    this.master.gain.value=0
    this.master.connect(compressor).connect(c.destination)
    this.storm.loop=true
    const bass=c.createBiquadFilter()
    bass.type='lowshelf';bass.frequency.value=170;bass.gain.value=5
    c.createMediaElementSource(this.storm).connect(bass).connect(this.master)
    const data=this.noise.getChannelData(0)
    for(let i=0;i<data.length;i++) data[i]=Math.random()*2-1
    const wind=c.createBufferSource(),filter=c.createBiquadFilter(),gain=c.createGain(),lfo=c.createOscillator(),depth=c.createGain()
    wind.buffer=this.noise;wind.loop=true;filter.type='bandpass';filter.frequency.value=180;gain.gain.value=.23
    lfo.frequency.value=.081;depth.gain.value=93;lfo.connect(depth).connect(filter.frequency)
    wind.connect(filter).connect(gain).connect(this.master);wind.start();lfo.start()
  }
  toggle(on:boolean){
    this.enabled=on;clearTimeout(this.timer)
    this.master.gain.setTargetAtTime(on?.9:0,this.ctx.currentTime,.08)
    if(!on){this.storm.pause();return}
    void this.ctx.resume();void this.storm.play().catch(()=>{})
    const haunt=()=>{
      if(!this.enabled)return
      this.echo(Math.random()<.5?330:98)
      this.timer=window.setTimeout(haunt,12000+Math.random()*19000)
    }
    this.timer=window.setTimeout(haunt,9400)
  }
  flash(){
    if(!this.enabled)return 0
    const t=this.storm.currentTime
    for(const at of [5.25,33,50,66,73,87.2,90.8,105,156]){
      const age=t-at
      if(age>=0&&age<1.4)return Math.min(1,age*10)*Math.exp(-age*3.6)
    }
    return 0
  }
  private gust(delay:number,length:number,attack:number,from:number,to:number,amount:number,pan:number,q=1){
    const c=this.ctx,t=c.currentTime+delay,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),side=c.createStereoPanner()
    s.buffer=this.noise;f.type='bandpass';f.Q.value=q
    f.frequency.setValueAtTime(from,t);f.frequency.exponentialRampToValueAtTime(to,t+length)
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amount,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+length)
    side.pan.setValueAtTime(pan,t);side.pan.linearRampToValueAtTime(pan*.3,t+length)
    s.connect(f).connect(g).connect(side).connect(this.master);s.start(t,Math.random()*(6-length),length)
  }
  step(){
    if(!this.enabled)return
    this.gust(0,.38,.015,330,110,.54,0)
    this.gust(.03,.27,.018,3200,1200,.068,0)
  }
  echo(note:number){
    if(!this.enabled)return
    const pan=Math.random()>.5?.77:-.77
    if(note===98){
      // Uneven splintering followed by the low strain of the trunk.
      for(let i=0;i<8;i++)this.gust(i*i*.016,.21,.003,1900-i*140,240,.24-i*.02,pan)
      this.gust(.12,3.9,.63,310,84,1.1,pan,12)
    }else if(note===196){
      this.gust(0,5,.6,96,41,1.65,.45,1.6)
      this.gust(1.1,4,.48,170,55,.56,-.5)
    }else{
      for(const hz of [640,1320,3600]){
        this.gust(0,1.25,.61,hz*.75,hz*1.2,.115,pan,4)
        this.gust(1,2.95,.47,hz*1.2,hz*.43,.16,-pan,3)
      }
    }
  }
  dispose(){this.toggle(false);void this.ctx.close()}
}
