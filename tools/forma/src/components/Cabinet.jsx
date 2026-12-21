import {asset} from '../settings'
import {fronts,outline,elevation,panel,plinth,radius} from '../profile'

// Extrude a curved edge parallel to the depth axis, in front-plane coordinates.
// Each end is a true arc, so the top, side and fillet share the same tangents.
function sweep(x,y,endX,endY,r,u,v) {
 return `M${x} ${y} A${r} ${r} 0 0 1 ${endX} ${endY}
   l${-u} ${-v} A${r} ${r} 0 0 0 ${x-u} ${y-v} Z`
}

export default function Cabinet({c,id,story=false,opened=false}){
 const {w,h,d,n,wood,pull}=c,H=h-plinth,bay=(w-2*panel)/n
 const url=k=>'url(#'+id+k+')'

 // The construction view looks down into the drawers. The preview is nearer eye level.
 const angle=story ? .095 : .055, dx=.50, dy=story ? .34 : .205
 const pos=(x,y,z=0)=>'translate('+(x+dx*z)+' '+(y-angle*x+dy*z)+')'
 const front=`matrix(1 ${-angle} 0 1 0 0)`
 const top=`matrix(1 ${-angle} ${dx} ${dy} 0 0)`
 const side=`matrix(${dx} ${dy} 0 1 0 0)`
 const U=dx*d, V=(dy+angle*dx)*d, len=Math.hypot(U,V)
 const nx=V/len, ny=U/len, R=radius, inner=R-panel
 const bendWidth=R*(nx+ny)
 const rim=`M0 ${R} A${R} ${R} 0 0 1 ${R} 0 H${w-R} A${R} ${R} 0 0 1 ${w} ${R}
   h${-panel} A${inner} ${inner} 0 0 0 ${w-R} ${panel} H${R}
   A${inner} ${inner} 0 0 0 ${panel} ${R} Z`
 const topEdge=sweep(0,R,R,0,R,U,V)
 const farEdge=sweep(w-R,0,w-R+R*nx,R-R*ny,R,U,V)
 const lowerEdge=sweep(R-R*nx,H-R+R*ny,0,H-R,R,U,V)
 const scale=story?1:Math.max(.83,Math.min(1.05,180/w))
 const vw=story?286:Math.max(245/scale,w+U+26)
 const vh=story?207:Math.max(132,h+d*dy+w*angle+32)
 const x0=w/2-vw/2-d*.15,y0=(h-d*dy-w*angle-vh)/2
 function box(x,y,z,W,H,D,{light=false,inside=false,base=false,r=.45,grain='grain'}={}){
   const texture=url(light?'inside':grain)
   return <g transform={pos(x,y,z)} stroke="#1b0f08" strokeOpacity=".36" strokeWidth=".2" strokeLinejoin="round">
     <g transform={side}><rect x={-D} width={D} height={H} fill={texture} rx={r}/><rect x={-D} width={D} height={H} fill={url('side')} rx={r}/></g>
     <g transform={top}><rect y={-D} width={W} height={D} fill={texture} rx={r}/><rect y={-D} width={W} height={D} fill={url('top')} rx={r}/></g>
     <g transform={front}><rect width={W} height={H} rx={r} fill={texture}/><rect width={W} height={H} rx={r} fill={inside?'#1a0e07bb':base?'#190c0666':url('sheen')}/></g>
   </g>
 }
 const drawers=fronts(c).reverse()
 const floor=H-R-panel
 function skin(path,light){
   return <><path d={path} fill={url('grain')}/><path d={path} fill={light}/></>
 }
 return <svg className="model" viewBox={[x0,y0,vw,vh].join(' ')} role="img" aria-label={'Linea, '+w+' cm, liczba szuflad '+n}>
   <defs>
    {['grain','inside'].map((name,i)=><pattern id={id+name} key={name} width={w} height={Math.max(w*.5,h+2)} patternUnits="userSpaceOnUse">
     <image href={asset((i||wood?'oak':'walnut')+'.webp')} width={w} height={Math.max(w*.5,h+2)} preserveAspectRatio="none"/>
     <rect width={w} height={Math.max(w*.5,h+2)} fill={!i&&wood===2?'#080806e3':i?'#fbdfb245':'#491f090b'}/>
    </pattern>)}
    <linearGradient id={id+'side'} x2="95%" y2="20%"><stop stopColor="#160900" stopOpacity=".5"/><stop offset=".87" stopColor="#150800" stopOpacity=".23"/><stop offset="1" stopColor="#fff8d8" stopOpacity=".055"/></linearGradient>
    <linearGradient id={id+'top'} x2="35%" y2="85%"><stop stopColor="#ffe8ce" stopOpacity=".37"/><stop offset=".93" stopColor="#ffe5c7" stopOpacity=".06"/><stop offset="1" stopColor="#fff9ee" stopOpacity=".25"/></linearGradient>
    <linearGradient id={id+'sheen'} gradientUnits="userSpaceOnUse" x1="0" x2={w} y2={H*.43}><stop stopColor="#221509" stopOpacity=".23"/><stop offset=".58" stopColor="#fff0bf" stopOpacity=".09"/><stop offset="1" stopColor="#120901" stopOpacity=".13"/></linearGradient>
    <linearGradient id={id+'bend'} gradientUnits="userSpaceOnUse" x1="0" y1={R} x2={nx*bendWidth} y2={R-ny*bendWidth}>
     <stop stopColor="#180b04" stopOpacity=".32"/>
     <stop offset=".29" stopColor="#2b1104" stopOpacity=".12"/>
     <stop offset=".68" stopColor="#ffd599" stopOpacity=".21"/>
     <stop offset=".83" stopColor="#ffedcb" stopOpacity=".47"/>
     <stop offset="1" stopColor="#ffebce" stopOpacity=".19"/>
    </linearGradient>
    <linearGradient id={id+'lip'} x2="0%" y2="100%">
     <stop stopColor="#fff4dd" stopOpacity=".51"/>
     <stop offset=".25" stopColor="#f9d6a5" stopOpacity=".1"/>
     <stop offset="1" stopColor="#230f02" stopOpacity=".36"/>
    </linearGradient>
    <linearGradient id={id+'metal'} x2="0%" y2="100%"><stop stopColor={pull===1?'#ffe3ac':'#595854'}/><stop offset=".5" stopColor={pull===1?'#bc8b4e':'#222'}/><stop offset="1" stopColor={pull===1?'#714621':'#111'}/></linearGradient>
    <filter id={id+'soft'} x="-60%" y="-90%" width="220%" height="300%"><feGaussianBlur stdDeviation="3"/></filter>
   </defs>
   <g data-part="plinth">
    <g transform={pos(0,h)}><g transform={top}><rect fill="#23190c" width={w+3} height={d+4} x="-4" y={-d+5} opacity=".35" filter={url('soft')}/></g></g>
    {box(6,H,-5,w-12,plinth,d-10,{base:true})}
   </g>
   <g transform={front}>
    <g transform={`translate(${-U} ${-V})`}>
     {skin(outline({x:panel,y:panel,width:w-2*panel,height:H-2*panel,left:inner,right:inner}),'#140904bb')}
    </g>
    {skin(`M${R} ${H-panel} l${-U} ${-V} h${w-2*R} l${U} ${V} Z`,url('top'))}
    {skin(sweep(w-panel,H-R,w-R,H-panel,inner,U,V),'#210c0455')}
    {skin(sweep(R,H-panel,panel,H-R,inner,U,V),url('top'))}
    {skin(`M0 ${H-R} l${-U} ${-V} h${panel} l${U} ${V} Z`,url('top'))}
    {skin(lowerEdge,'#1b090184')}
    <g transform={`translate(0 ${H}) scale(1 -1)`}>{skin(rim,'#24130466')}</g>
   </g>
   {box(w-panel,R,0,panel,H-2*R,d,{r:0})}
   {drawers.slice(0,-1).map((_,i)=><g key={i}>{box(1+bay*(i+1),2,-2.5,2,H-4,d-4.1,{inside:true})}</g>)}
   {drawers.map((f,index)=>{
     const i=n-index-1,{x,y,width:W,left,right}=f,D=d-5.8
     const u=2.2*dx,v=2.2*(dy+angle*dx),end=x+W
     const face=outline(f)
     return <g key={i} data-part="drawer" data-index={i} className={story?'':'drawer'} style={story?undefined:{transform:opened?'translate('+(d-8)*(i===0?1:.5)*dx+'px, '+(d-8)*(i===0?1:.5)*dy+'px)':'none'}}>
      {box(x+1,floor,-2,W-2,1.6,D,{light:true})}
      {box(x+1,11,-D,W-2,floor-11,1.8,{light:true})}
      {box(x+W-3,11,-2,2,floor-11,D,{light:true})}
      {box(x+1,11,-2,2,floor-11,D,{light:true})}
      <g transform={front}>
       {skin(`M${x} ${y+left} l${-u} ${-v} v${f.height-2*left} l${u} ${v} Z`,'#1e0e047a')}
       {skin(sweep(x,y+left,x+left,y,left,u,v),url('top'))}
       {skin(`M${x+left} ${y} l${-u} ${-v} h${W-left-right} l${u} ${v} Z`,url('top'))}
       {skin(sweep(end-right,y,end-right+nx*right,y+right-ny*right,right,u,v),url('top'))}
       <path d={face} fill={url('grain')} stroke="#180c05" strokeWidth=".35"/>
       <path d={face} fill={url('sheen')} stroke="#ffdfa84a" strokeWidth=".12"/>
       {!!pull&&<g transform={'translate('+(x+W/2-7)+' 8)'}><rect y="1" width="14" height="1.7" rx=".45" fill="#180e0c65"/><rect width="14" height="1.6" rx=".4" fill={url('metal')} stroke="#21150b" strokeWidth=".18"/></g>}
      </g>
     </g>
   })}
   <g data-part="side">
    <g transform={front}>{skin(`M0 ${R} l${-U} ${-V} h${panel} l${U} ${V} Z`,url('top'))}</g>
    <g transform={side}>
     <rect x={-d} y={R-.08} width={d} height={H-2*R+.16} fill={url('grain')}/>
     <rect x={-d} y={R-.08} width={d} height={H-2*R+.16} fill={url('side')}/>
    </g>
    <g transform={front}>{skin(`M0 ${R-.07} h${panel} v${H-2*R+.14} H0 Z`,url('sheen'))}</g>
   </g>
   <g data-part="top">
    <g transform={front}>
     {skin(sweep(w-R,panel,w-panel,R,inner,U,V),'#24120766')}
     {skin(topEdge,url('bend'))}
     {skin(farEdge,url('top'))}
    </g>
    <g transform={top}>
     <rect x={R-.08} y={-d} width={w-2*R+.16} height={d} fill={url('grain')}/>
     <rect x={R-.08} y={-d} width={w-2*R+.16} height={d} fill={url('top')}/>
    </g>
    <g transform={front}>
     {skin(rim,url('lip'))}
     <path d={`M0 ${R} A${R} ${R} 0 0 1 ${R} 0 H${w-R} A${R} ${R} 0 0 1 ${w} ${R}`} fill="none" stroke="#fff1d2" strokeOpacity=".52" strokeWidth=".32"/>
    </g>
   </g>
 </svg>
}

export function Blueprint({c}){
 const {w,h,d}=c
 const k=Math.min(750/(w+d),260/h),W=w*k,H=h*k,D=d*k
 const lines=(x,y,length,label,vertical)=> <g transform={'translate('+x+' '+y+')'+(vertical?' rotate(-90)':'')}>
  <path d={'M0 0h'+length+'M0 -8v16M'+length+' -8v16'} strokeWidth="1.5"/>
  <text x={length/2} y="-10">{label}</text>
 </g>
 return <svg className="blueprint" viewBox="0 0 1000 500" role="img" aria-label={'Rysunek techniczny '+w+' na '+h+' na '+d+' cm'} xmlns="http://www.w3.org/2000/svg">
  <g transform={'translate('+(460-(W+D)/2)+' '+(250-H/2)+')'} stroke="#312e28" strokeWidth="2" fill="none" textAnchor="middle">
   {[0,1].map(i=>{
    const {profile,handles}=elevation(c,i)
    return <g key={i} transform={'translate('+(i?W+85:0)+' 0)'}>
    <g transform={`scale(${k})`} strokeWidth={2/k}>
     <path d={profile}/>
     {handles&&<path d={handles}/>}
    </g>
    {lines(0,-27,i?D:W,(i?d:w)+' cm')}
    <text x={i?D/2:W/2} y={H+50}>{i?'Bok':'Front'}</text>
   </g>})}
   {lines(-26,H,H,h+' cm',true)}
  </g>
  <style>{'.blueprint text{font: 28px Forma,Arial,sans-serif;stroke:none;fill:#28241e}'}</style>
 </svg>
}
