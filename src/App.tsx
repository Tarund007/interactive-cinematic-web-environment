import {useEffect,useRef,useState} from 'react'
import {effects} from './atmosphere'
import {Soundscape} from './audio'

const places=[
  {name:'The Mother Tree',line:'The prayer cloths stir against the wind. Something beneath the roots breathes.',x:.35,y:.32,note:98},
  {name:'The Walled Town',line:'Thunder rolls over the tiled roofs. Below, the gates close for the night.',x:.74,y:.52,note:196},
  {name:'The Spirit Tablets',line:'Rain has washed away the names. Small green flames still keep watch.',x:.19,y:.59,note:330}
]
const paths={sound:'M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14',mute:'M3 9h4l5-4v14l-5-4H3z M16 10l5 5m0-5-5 5',expand:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',shrink:'M9 4v5H4m16 0h-5V4m0 16v-5h5M4 15h5v5',help:'M8 8a4 4 0 1 1 6 3.45Q12 12.6 12 15m0 3.5v.4',mouse:'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0z M12 6v4',drag:'M2 12h20M12 2v20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3m14-6 3 3-3 3',close:'M5 5l14 14M19 5 5 19',back:'M20 12H4m6-6-6 6 6 6'}
function Icon({id}:{id:keyof typeof paths}){return <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round"><path d={paths[id]}/></svg>}

export default function App(){
  const scene=useRef<HTMLDivElement>(null),art=useRef<HTMLImageElement>(null),canvas=useRef<HTMLCanvasElement>(null),view=useRef<HTMLDivElement>(null),audio=useRef<Soundscape|null>(null),dialog=useRef<HTMLDialogElement>(null)
  const [sound,setSound]=useState(false),[full,setFull]=useState(false),[place,select]=useState(-1),[moved,move]=useState(false)
  const go=useRef((_n:number)=>{})
  function toggleSound(){audio.current??=new Soundscape();audio.current.toggle(!sound);setSound(!sound)}
  async function fullscreen(){if(!document.fullscreenEnabled){setFull(!full);return}if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
  useEffect(()=>{
    const panel=view.current!,world=scene.current!,fx=effects(canvas.current!,art.current!)
    let z=1,x=.48,y=.414,zoom=z,cx=x,cy=y,w=0,h=0,W=0,H=0,frame=0,last=0,prev=0,focus=-1,down=false,dist=0,startX=0,startY=0,mx=0,my=0,step=0
    const clamp=(v:number,min:number,max:number)=>Math.min(max,Math.max(min,v))
    const maxZoom=()=>clamp(6144/(w*Math.min(window.devicePixelRatio||1,2)),1.48,2.65)
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)')
    function size(){W=panel.clientWidth;H=panel.clientHeight;w=Math.max(W,H*1.5)*1.045;h=w/1.5;z=Math.min(z,maxZoom())}size()
    const center=()=>W<H?.445:.48;x=cx=center()
    function unfocus(){if(focus!==-1)select(focus=-1)}
    function navigate(n:number){
      focus=n;select(n);move(n>=0)
      if(n<0){z=1;x=center();y=.414;mx=my=0;return}
      const p=places[n];z=Math.min(maxZoom(),W<H?1.55:2.06);x=p.x;y=p.y;audio.current?.echo(p.note);fx.burst(x*1536,y*1024,performance.now()/1000)
    }go.current=navigate
    function advance(delta:number){
      unfocus();const next=clamp(z+delta,1,maxZoom());if(next===z)return
      const f=next<z?(z-next)/(z-1):(next-z)/(maxZoom()-z)
      x+=((next<z?center():.345)-x)*f;y+=((next<z?.45:.37)-y)*f;z=next;move(z>1.02)
      if(performance.now()-step>340){audio.current?.step();step=performance.now()}
    }
    function pan(dx:number,dy:number){unfocus();x-=dx/(w*z);y-=dy/(h*z);move(true)}
    function pointer(e:PointerEvent){
      if(!down){if(e.pointerType==='mouse'){mx=e.clientX/W-.5;my=e.clientY/H-.5}return}
      const dx=e.clientX-startX,dy=e.clientY-startY;startX=e.clientX;startY=e.clientY;dist+=Math.hypot(dx,dy)
      if(dist>4){if(e.pointerType==='touch'&&Math.abs(dy)>Math.abs(dx)*1.6)advance(-dy*.004);else pan(dx,dy)}
    }
    function start(e:PointerEvent){panel.setPointerCapture(e.pointerId);down=true;dist=0;startX=e.clientX;startY=e.clientY}
    function release(e:PointerEvent){
      down=false;if(dist>5||e.type==='pointercancel')return
      const r=world.getBoundingClientRect(),u=(e.clientX-r.x)/r.width,v=(e.clientY-r.y)/r.height
      if(focus>=0){navigate(-1);return}
      if(u>.21&&u<.53&&v<.415)navigate(0)
      else if(u>.47&&v>.22&&v<.8)navigate(1)
      else if(u<.243&&v>.43)navigate(2)
      else if(v>.4&&u<.68)advance(.44)
      else {fx.burst(u*1536,v*1024,performance.now()/1000);audio.current?.echo(392)}
    }
    function wheel(e:WheelEvent){e.preventDefault();advance(clamp(e.deltaY*(e.deltaMode?.05:.0016),-.32,.32))}
    function key(e:KeyboardEvent){
      if(dialog.current?.open)return
      const k=e.key.toLowerCase()
      if(k==='escape'||k==='r'||k==='home')navigate(-1)
      if(k==='w'||k==='arrowup')advance(.13)
      if(k==='s'||k==='arrowdown')advance(-.13)
      if(k==='a'||k==='arrowleft')pan(65,0)
      if(k==='d'||k==='arrowright')pan(-65,0)
      if(['1','2','3'].includes(k))navigate(+k-1)
      if(k==='?')dialog.current?.showModal()
    }
    function draw(time:number){
      const ease=1-Math.exp(-Math.min(time-prev,50)*(down?.025:.0045));prev=time
      zoom+=(z-zoom)*ease
      const boundX=W/(2*w*z),boundY=H/(2*h*z)
      x=clamp(x,boundX,1-boundX);y=clamp(y,boundY,1-boundY)
      cx+=(x+mx*.023/zoom-cx)*ease;cy+=(y+my*.021/zoom-cy)*ease
      const tx=clamp(W/2-cx*w*zoom,W-w*zoom,0),ty=clamp(H/2-cy*h*zoom,H-h*zoom,0)
      world.style.transform=`translate3d(${tx}px,${ty}px,0) scale(${zoom*w/6144})`
      if(time-last>33){fx.paint(time/1000);last=time
        panel.style.setProperty('--light',String(reduced.matches?0:(audio.current?.flash()??0)*.34))}
      frame=requestAnimationFrame(draw)
    }frame=requestAnimationFrame(draw)
    const change=()=>setFull(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange',change);window.addEventListener('resize',size);window.addEventListener('keydown',key)
    panel.onpointerdown=start;panel.onpointermove=pointer;panel.onpointerup=panel.onpointercancel=release;panel.onwheel=wheel
    return ()=>{cancelAnimationFrame(frame);window.removeEventListener('resize',size);window.removeEventListener('keydown',key);document.removeEventListener('fullscreenchange',change);audio.current?.dispose()}
  },[])
  return <main className="fixed inset-0 overflow-hidden select-none">
    <div ref={view} className="absolute inset-0 touch-none cursor-grab active:cursor-grabbing" aria-label="Explore Wraith Pass">
      <div ref={scene} className="world absolute origin-top-left pointer-events-none"><img ref={art} src="/pass-hd.jpg" fetchPriority="high" alt="A wet stone path descends towards a twisted ancient tree overlooking a lantern-lit walled town at dusk."/><canvas width="1536" height="1024" ref={canvas}/></div>
    </div>
    <div className="shade absolute inset-0 pointer-events-none"/>
    <header className="absolute flex items-center justify-between pointer-events-none">
      <button className="brand inline-flex items-center" onClick={()=>go.current(-1)} title="Return to the pass">
        <svg width="52" height="38" viewBox="0 0 52 38" fill="none" aria-hidden="true"><circle cx="34" cy="10" r="5" fill="#d88359"/><path d="M1 30l8-8 3 1L23 6l7 12 4-2 7 8 3-1 7 7M8 30l10-9 5-12-2 11-4 8m7-16 3 10 5 6m2-11 2 6 5 5M1 33q15-3 24-2t24 1" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round"/></svg>Wraith Pass
      </button>
      <nav className="flex items-center gap-2.5">
        <button title={sound?'Mute sound':'Enable thunderstorm sound'} aria-label={sound?'Mute sound':'Enable thunderstorm sound'} onClick={toggleSound}><Icon id={sound?'sound':'mute'}/></button>
        <button title="How to explore" aria-label="How to explore" onClick={()=>dialog.current?.showModal()}><Icon id="help"/></button>
        {document.fullscreenEnabled&&<button title={full?'Exit fullscreen':'Fullscreen'} aria-label={full?'Exit fullscreen':'Fullscreen'} onClick={fullscreen}><Icon id={full?'shrink':'expand'}/></button>}
      </nav>
    </header>
    <footer className="absolute text-center pointer-events-none">
      {place>=0&&<section key={place}><h2>{places[place].name}</h2><p>{places[place].line}</p></section>}
      {moved?<button className="return inline-flex items-center gap-2" onClick={()=>go.current(-1)}><Icon id="back"/>Return to pass</button>:<div className="hints flex justify-center items-center"><Icon id="mouse"/><span className="desktop">Scroll to move</span><span className="mobile">Swipe to move</span><i/><Icon id="drag"/>Drag to look</div>}
    </footer>
    <dialog ref={dialog} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}><article>
      <button className="absolute right-4 top-4" onClick={()=>dialog.current?.close()} aria-label="Close"><Icon id="close"/></button>
      <h2>Explore the pass</h2><p>Scroll or swipe up and down to walk. Drag to look around, or use the arrow keys. Press R to return.</p><p>Touch a landmark in the landscape, or choose one below to reveal its story.</p>
      {places.map((p,i)=><button className="place flex w-full items-center" key={p.name} onClick={()=>{dialog.current?.close();go.current(i)}}><small>{i+1}</small>{p.name}</button>)}
    </article></dialog>
  </main>
}
