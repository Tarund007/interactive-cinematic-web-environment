function mist(){
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=128
  const c=canvas.getContext('2d')!,img=c.createImageData(256,128)
  const fields=[4,8,16,32,64].map(n=>{
    const a=Array.from({length:(n+1)**2},()=>Math.random())
    return (x:number,y:number)=>{
      x*=n;y*=n
      const i=Math.floor(x)+Math.floor(y)*(n+1),dx=x%1,dy=y%1
      return (a[i]*(1-dx)+a[i+1]*dx)*(1-dy)+(a[i+n+1]*(1-dx)+a[i+n+2]*dx)*dy
    }
  })
  for(let i=0;i<256*128;i++){
    const x=i%256/256,y=Math.floor(i/256)/128
    const v=fields.reduce((s,f,k)=>s+(f(x,y)-.5)/(1+k*.5),.34)
    img.data.set([150,189,212,Math.max(0,v)*255*Math.max(0,1-4*((x-.5)**2+(y-.5)**2))**2],i*4)
  }
  c.putImageData(img,0,0);return canvas
}
export function effects(canvas:HTMLCanvasElement,image:HTMLImageElement){
  const ctx=canvas.getContext('2d')!, fog=mist(),random=Math.random
  const lights:number[][]=[]
  function sample(){
    ctx.drawImage(image,0,0,1536,1024)
    const pixels=ctx.getImageData(0,0,1536,1024).data
    for(let i=0;i<85000;i++){
      const x=700+Math.floor(random()*836),y=270+Math.floor(random()*550),p=(y*1536+x)*4
      if(pixels[p]>158 && pixels[p]-pixels[p+2]>55) lights.push([x,y,random()*8,random()*1.7+.4])
    }
    ctx.clearRect(0,0,1536,1024)
  }
  if(image.complete&&image.naturalWidth)sample();else image.onload=sample
  const spirits=[[485,388],[510,355],[456,337],[592,405],[392,460],[358,537],[324,674],[245,610],[680,546],[624,480],[368,375],[421,410],[537,425],[584,583],[219,758],[156,695]]
  const drops=Array.from({length:310},()=>[random()*1536,random()*1040,random()])
  const motes=Array.from({length:90},()=>[random()*1536,random()*710,random()*6,random()*1.6])
  const glow=document.createElement('canvas');glow.width=glow.height=100
  const g=glow.getContext('2d')!,gradient=g.createRadialGradient(50,50,0,50,50,50)
  gradient.addColorStop(0,'#edfff9');gradient.addColorStop(.055,'#bcfff1');gradient.addColorStop(.13,'#56ffd691');gradient.addColorStop(.4,'#37efc82f');gradient.addColorStop(1,'#38ffd000');g.fillStyle=gradient;g.fillRect(0,0,100,100)
  let pulse=-10,px=0,py=0
  return {burst(x:number,y:number,t:number){pulse=t;px=x;py=y},paint(t:number){
    ctx.clearRect(0,0,1536,1024)
    for(const [x,y,w,h,a] of [[310,390,580,150,.36],[680,562,570,215,.35],[100,720,630,200,.24],[975,278,870,110,.22],[1250,140,1150,190,.16]]){
      ctx.globalAlpha=a;ctx.drawImage(fog,x-w/2+110*Math.sin(t*.1+y),y-h/2+10*Math.sin(t*.21+x),w,h)
    }
    ctx.fillStyle='#ffaf49'
    for(const [x,y,k,r] of lights){ctx.globalAlpha=.34+.31*Math.sin(k+t*r*2);ctx.fillRect(x,y,r,r)}
    ctx.fillStyle='#aee4df'
    for(const [x,y,k,r] of motes){ctx.globalAlpha=.19+.18*Math.sin(t+k);ctx.fillRect((x+t*8)%1536,1000-((y+t*6)%710)+10*Math.sin(t+k),r,r)}
    for(const [i,[x,y]] of spirits.entries()){
      const r=16+9*Math.sin(i*56)+5*Math.cos(t+i);ctx.globalAlpha=.62+.32*Math.sin(t*1.4+i*51)
      ctx.drawImage(glow,x-r+17*Math.cos(t*.46+i),y-r+14*Math.sin(t*.64+i*8),r*2,r*2)
    }
    ctx.strokeStyle='#c1e1fc';ctx.lineWidth=.85;ctx.globalAlpha=.13;ctx.beginPath()
    for(const [x,y,speed] of drops){
      const travel=t*(480+speed*550), sx=(x+travel*.13)%1536,sy=(y+travel)%1040-16,len=4+speed*10
      ctx.moveTo(sx,sy);ctx.lineTo(sx+len*.13,sy+len)
    }
    ctx.stroke()
    const age=t-pulse
    if(age>=0&&age<3)for(let i=0;i<25;i++){
      const d=(1-Math.exp(-age*1.45))*(30+i*3);ctx.globalAlpha=(1-age/3)**2;ctx.drawImage(glow,px+Math.sin(i*9)*d-13,py+Math.cos(i*9)*d-age*35-13,26,26)
    }
    ctx.globalAlpha=1
  }}
}
