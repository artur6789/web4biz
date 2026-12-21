import {asset} from '../settings'
import {supports} from '../profile'

// Project a capsule-shaped slab and two turned pedestals in centimetres.
// The steeper view in Konstrukcja leaves room for the exploded components.
export default function Table({c,id,story=false,overhead=false}){
 const {w,h,d,wood,thickness:t,fluted}=c
 const {r,centres}=supports(c)
 const angle=story?.34:.19,tilt=story?.055:.035
 const url=key=>'url(#'+id+key+')'
 const width=story?286:Math.max(230,w+34)
 const height=story?207:Math.max(140,h+d*angle+32)
 const view=overhead?[-width/2,-height/2,width,height]:[-width/2,(h-height)/2,width,height]
 const topPlane='matrix(1 0 0 '+angle+' 0 0)'
 const spanX=w/2,spanY=d/2
 const stops=(name,colors,vertical=false)=><linearGradient id={id+name} x2={vertical?0:1} y2={vertical?1:0}>
  {colors.map(([offset,color],i)=><stop key={i} offset={offset} stopColor={color}/>)}
 </linearGradient>
 const slab=(inset=0)=>({x:-spanX+inset,y:-spanY+inset,width:w-2*inset,height:d-2*inset,rx:spanY-inset})
 function surface(inset){
  return <>
   <rect {...slab(inset)} fill={url('grain')}/>
   <rect {...slab(inset)} fill={url('daylight')}/>
   <rect {...slab(inset)} fill="none" stroke="#fff1cd66" strokeWidth=".45"/>
  </>
 }
 function base(x,i){
  const rr=r*angle
  const body=`M${-r} ${t+1}a${r} ${rr} 0 0 0 ${2*r} 0V${h}a${r} ${rr} 0 0 1 ${-2*r} 0Z`
  // Sample a half-circle at equal angles. Vertical ribs narrow towards the silhouette.
  const ribs=Array.from({length:31},(_,n)=>r*Math.sin(Math.PI*(n/30-.5)))
  return <g transform={`translate(${x} 0)`} key={i}>
    <g data-part={'column'+i}>
     <ellipse cy={h+1} cx="-2" rx={r*1.12} ry={rr+2} fill="#23140999" filter={url('blur')}/>
     <ellipse cy={h} rx={r+.3} ry={rr+.4} fill="#1c110b"/>
     <path d={body} fill={url('vertical')}/>
     {!!fluted&&ribs.slice(1).map((b,j)=>{
       const a=ribs[j],z=angle*Math.sqrt(Math.max(0,r*r-((a+b)/2)**2))
       return <rect key={j} x={a} y={t+1+z} width={b-a+.04} height={h-t-1} rx={.13} fill={url('reed')}/>
     })}
     <path d={body} fill={url('round')}/>
     <path d={body} fill={url('ambient')}/>
     <ellipse cy={t+1} rx={r} ry={rr} fill={url('grain')} stroke="#2b150a" strokeWidth=".22"/>
     <ellipse cy={t+1} rx={r} ry={rr} fill="#12090440"/>
    </g>
    <g data-part="mount">
     <ellipse cy={t+1} rx={r-2} ry={rr*.9} fill="#35261f"/>
     <ellipse cy={t} rx={r-2} ry={rr*.9} fill="#877366" stroke="#1b110d" strokeWidth=".28"/>
     {[-1,1].map(n=><ellipse key={n} cx={n*12} cy={t} rx="1.2" ry={angle*1.2} fill="#201a16"/>)}
    </g>
  </g>
 }
 return <svg className="model table-model" viewBox={view.join(' ')} role="img"
   aria-label={`Stół Onda, ${w} na ${d} cm, ${overhead?'widok z góry':fluted?'ryflowane podstawy':'gładkie podstawy'}`}>
  <defs>
   {['grain','vertical'].map((key,i)=>
    <pattern key={key} id={id+key} width={w} height={w/2} x={-w/2} y={-w/4}
      patternTransform={i?'rotate(90)':undefined} patternUnits="userSpaceOnUse">
     <image href={asset((wood?'oak':'walnut')+'.webp')} width={w} height={w/2} preserveAspectRatio="none"/>
     <rect width={w} height={w/2} fill={wood===2?'#080806e3':'#471c0509'}/>
    </pattern>)}
   {stops('daylight',[[0,'#1d0c0240'],[.47,'#ffe9be18'],[.85,'#fff0c541'],[1,'#fffce02e']])}
   {stops('round',[[0,'#16080099'],[.22,'#1d090362'],[.58,'#13060015'],[.83,'#ffdea742'],[1,'#2513075c']])}
   {stops('reed',[[0,'#220a00de'],[.18,'#3414054a'],[.6,'#ffeac521'],[.81,'#ffe7a94c'],[1,'#1f0a00d9']])}
   {stops('ambient',[[0,'#170901b0'],[.25,'#1a0e061e'],[.8,'#3017020b'],[1,'#200b026e']],true)}
   {stops('rim',[[0,'#32110077'],[.33,'#49200352'],[.69,'#ffe1a818'],[.9,'#ffedca88'],[1,'#51260e66']])}
   <filter id={id+'blur'} x="-50%" y="-115%" width="200%" height="330%"><feGaussianBlur stdDeviation="3"/></filter>
  </defs>
  {overhead?surface(0):<g transform={`skewY(${-tilt*180/Math.PI})`}>
   <g transform={`translate(-8 ${h}) scale(1 ${angle})`}>
    <rect {...slab()} fill="#473420" opacity=".14" filter={url('blur')}/>
   </g>
   {centres.map((x,i)=>base(x-spanX,i))}
   <g data-part="top">
    {/* Concentric slices around the rolled edge. The widest section is half way down. */}
    {['#150700c4','#21090187','#19080162','#17080137','#14050015','#fffff610','#ffe6ab2c','#ffe6ab55'].map((shade,i)=>{
      const theta=Math.PI*i/8,inset=t*(1-Math.sin(theta))/2
      const y=t*(1+Math.cos(theta))/2
      return <g key={i} transform={`translate(0 ${y}) ${topPlane}`}>
       <rect {...slab(inset)} fill={url('grain')}/>
       <rect {...slab(inset)} fill={shade}/>
       <rect {...slab(inset)} fill={url('rim')}/>
      </g>
    })}
    <g transform={topPlane}>{surface(t/2)}</g>
   </g>
  </g>}
 </svg>
}
