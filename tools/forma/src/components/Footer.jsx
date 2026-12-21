import {useEffect,useRef} from 'react'
import {gsap} from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {asset,codeOf,dimensions,woods,models} from '../settings'
import {CopyButton,Icon,Swatches} from './UI.jsx'

// A single, continuous sheet of veneer runs across the five individually cut letters.
const lettering=[
 'M0 4H169V47H48V95H150V137H48V214H0Z',
 'M287 0C222 0 179 45 179 109S222 218 287 218 395 173 395 109 352 0 287 0ZM287 44C323 44 345 71 345 109S323 174 287 174 229 147 229 109 251 44 287 44Z',
 'M416 4H514C567 4 598 31 598 76Q598 123 555 140L608 214H550L505 148H465V214H416ZM465 46V107H513Q548 107 548 76Q548 46 513 46Z',
 'M625 214V4H683L746 127L808 4H866V214H818V81L764 185H727L673 81V214Z',
 'M880 214L961 4H1021L1102 214H1050L1034 170H947L931 214ZM961 129H1020L991 48Z'
]

function WoodMark({wood}){
 const ref=useRef(null)
 useEffect(()=>{
   gsap.registerPlugin(ScrollTrigger)
   const scope=ref.current
   const mm=gsap.matchMedia()
   mm.add('(prefers-reduced-motion: no-preference)',()=>{
    const letters=scope.querySelectorAll('.cut-letter')
    gsap.from(letters,{
     y:i=>22+6*i,rotation:i=>i%2===0?-1.5:1.5,transformOrigin:'50% 50%',stagger:.07,
     ease:'power2.out',scrollTrigger:{trigger:scope,start:'top bottom',end:'clamp(bottom 93%)',scrub:.38}
    })
    const light=scope.querySelector('.sunlight')
    const move=gsap.quickTo(light,'x',{duration:.45,ease:'power2.out'})
    function follow(event){
     if(event.pointerType!=='mouse')return
     const bounds=scope.getBoundingClientRect()
     move(event.clientX-bounds.left-bounds.width*.62)
    }
    const reset=()=>move(0)
    scope.addEventListener('pointermove',follow)
    scope.addEventListener('pointerleave',reset)
    return ()=>{
     scope.removeEventListener('pointermove',follow)
     scope.removeEventListener('pointerleave',reset)
    }
   })
   return ()=>mm.revert()
 },[])
 return <div ref={ref} className={'wood-mark finish-'+wood} role="img" aria-label={'FORMA — '+woods[wood]}>
  <svg viewBox="-8 -2 1114 231" aria-hidden="true">
   <defs>
    <pattern id="veneer" width="1110" height="555" patternUnits="userSpaceOnUse">
     <image href={asset((wood?'oak':'walnut')+'.webp')} width="1110" height="555" preserveAspectRatio="xMidYMid slice"/>
     <rect width="1110" height="555" className="stain"/>
    </pattern>
    <linearGradient id="finish" x1="0%" y1="100%" x2="95%" y2="10%">
     <stop stopColor="#190a03" stopOpacity=".31"/>
     <stop offset=".54" stopColor="#ffd6a0" stopOpacity=".03"/>
     <stop offset="1" stopColor="#fff5ed" stopOpacity=".17"/>
    </linearGradient>
    <linearGradient id="bevel" x1="0%" y1="0%" x2="20%" y2="100%">
     <stop stopColor="#fff1d2" stopOpacity=".72"/>
     <stop offset=".5" stopColor="#f4d0a6" stopOpacity=".3"/>
     <stop offset="1" stopColor="#41220c" stopOpacity=".45"/>
    </linearGradient>
    {lettering.map((d,i)=><path id={'cut-'+i} key={i} d={d} fillRule="evenodd" strokeLinejoin="round"/>)}
   </defs>
   {lettering.map((_,i)=>{
    const href='#cut-'+i
    return <g className="cut-letter" key={i}>
     <g className="edge">
      {[6,5,4,3,2,1].map(n=><use key={n} href={href} x={-n*.8} y={n} strokeWidth="1.6"/>)}
     </g>
     <use href={href} fill="url(#veneer)" stroke="url(#veneer)" strokeWidth="1.5"/>
     <use href={href} fill="url(#finish)" stroke="url(#bevel)" strokeWidth="1.25"/>
    </g>
   })}
  </svg>
  <div className="sunlight" aria-hidden="true"/>
 </div>
}

export default function Footer({c,choose}){
 const product=models[c.model]
 return <footer className="pad">
  <div className="materials">
   <div className="finish-selector">
    <p className="kicker">{product.type} {product.name} <span>/</span> {dimensions(c)}</p>
    <h2>{woods[c.wood]}</h2>
    <Swatches wood={c.wood} choose={choose}/>
   </div>
   <div className="config-code">
    <div><p className="number">Kod projektu</p><code>{codeOf(c)}</code></div>
    <CopyButton value={codeOf(c)}/>
   </div>
  </div>
  <WoodMark wood={c.wood}/>
  <div className="colophon">
   <a className="credits" href="https://www.web4biz.pl/">Projekt koncepcyjny <strong>web4biz.pl</strong> <Icon name="up" size={15}/></a>
   <a className="back" href="#model">Na górę <span><Icon name="down" size={17}/></span></a>
  </div>
 </footer>
}
