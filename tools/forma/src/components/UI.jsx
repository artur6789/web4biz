import {useEffect,useRef,useState} from 'react'
import {LayoutGroup,motion,useReducedMotion} from 'motion/react'
import {asset,woods,models} from '../settings'

const icons={
 arrow:'M4 12h16m-7-7 7 7-7 7',up:'M5 19 19 5M6 5h13v13',down:'M12 3v18m-7-7 7 7 7-7',
 plus:'M4 12h16M12 4v16',close:'M5 5l14 14M5 19 19 5',minus:'M4 12h16',copy:'M9 8h10q2 0 2 2v9q0 2-2 2H9q-2 0-2-2v-9q0-2 2-2ZM16 5V4q0-2-2-2H5Q3 2 3 4v10q0 2 2 2',
 cabinet:'M3 5.5h18q1 0 1 1v11H2v-11q0-1 1-1ZM4 18v2m16-2v2M9 6v11m6-11v11',
 layers:'M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
 detail:'M3 9V5q0-2 2-2h4m6 0h4q2 0 2 2v4m0 6v4q0 2-2 2h-4m-6 0H5q-2 0-2-2v-4m13-3a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 tune:'M3 7h3m5 0h10M3 17h10m5 0h3M6 7a2.5 2.5 0 1 1 5 0 2.5 2.5 0 0 1-5 0M13 17a2.5 2.5 0 1 1 5 0 2.5 2.5 0 0 1-5 0',
 pdf:'M4 15v5h16v-5M12 3v12m-5-5 5 5 5-5',share:'M10 14 14 10m-3-3 3-3a4.25 4.25 0 0 1 6 6l-3 3m-4 4-3 3a4.25 4.25 0 0 1-6-6l3-3',
 reset:'M4 4v6h6M4 10a8.3 8.3 0 1 1 1.6 7',check:'m4 12 5 5L20 6',
 ruler:'M2 8h20v9H2zM6 8v4m4-4v2m4-2v4m4-4v2',cube:'m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10'
}
export function Icon({name,size=20}){return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round"><path d={icons[name]}/></svg>}
export function Brand(){return <a className="brand inline-flex items-center gap-2" href="#model" aria-label="Forma — początek strony"><svg viewBox="0 0 32 32" width="31" height="31" aria-hidden="true"><path fill="currentColor" d="M2 2H32L26 8H8V26L2 32ZM11 11H25L19 17H17V23L11 29Z"/></svg>FORMA</a>}
export function Swatches({wood,choose}){
 return <div className="swatches flex items-center" role="group" aria-label="Wykończenie drewna">{woods.map((label,i)=>
   <button key={i} className={'wood w'+i} aria-label={label} title={label} aria-pressed={i===wood} onClick={()=>choose(i)}><span style={{backgroundImage:'url("'+asset((i?'oak':'walnut')+'.webp')+'")'}}/></button>)}</div>
}

// Watermelon UI · Continuous Tabs, adapted to real fragment links and scroll position.
const nav=[
 ['model','Kolekcja','cabinet'],['konstrukcja','Konstrukcja','layers'],
 ['detale','Detale','detail'],['konfigurator','Konfigurator','tune']
]
const pillSpring={type:'spring',stiffness:380,damping:30,mass:.9}

export function Header({quote,model}){
 const [active,setActive]=useState('model')
 const head=useRef(null)
 const reduced=useReducedMotion()
 useEffect(()=>{
   const header=head.current
   const sections=nav.map(([key])=>document.getElementById(key))
   let frame
   function measure(){
     frame=0
     const limit=header.offsetHeight+Math.min(innerHeight*.18,140)
     const current=sections.filter(s=>s.getBoundingClientRect().top<=limit).at(-1)
     header.classList.toggle('solid',scrollY>16)
     setActive(current?.id||'model')
   }
   function request(){if(!frame)frame=requestAnimationFrame(measure)}
   measure()
   window.addEventListener('scroll',request,{passive:true})
   window.addEventListener('resize',request)
   return ()=>{
     cancelAnimationFrame(frame)
     window.removeEventListener('scroll',request)
     window.removeEventListener('resize',request)
   }
 },[model])
 return <motion.header layoutRoot ref={head} className="mast pad">
   <Brand/>
   <LayoutGroup id="forma-menu">
    <nav id="links" aria-label="Menu główne">
     {nav.map(([key,label,icon])=>
      <a key={key} href={'#'+key} aria-current={key===active?'location':undefined}>
       {key===active&&<motion.span aria-hidden="true" className="active-pill" layoutId="active-pill"
          initial={false} transition={reduced?{duration:0}:pillSpring}/>}
       <span className="tab-label"><Icon name={icon} size={17}/>{label}</span>
      </a>)}
    </nav>
   </LayoutGroup>
   <button className="inquire" onClick={quote} aria-label="Zapytaj o wycenę">
    <span>Zapytaj o wycenę</span><span>Wycena</span><Icon name="up" size={16}/>
   </button>
 </motion.header>
}

// Watermelon UI · Scrub Slider. Keep native input snapping, keyboard and touch events.
export function Range({name,label,c,update}){
 const [min,max,step]=models[c.model].limits[name],v=c[name]
 const count=(max-min)/step,chosen=(v-min)/step,percent=100*chosen/count+'%'
 function set(value){update({[name]:value})}
 return <div className="range">
   <label htmlFor={name}>{label}</label>
   <div className="counter">
    <button disabled={v===min} aria-label={'Zmniejsz — '+label} onClick={()=>set(v-step)}><Icon name="minus" size={14}/></button>
    <span>{v} cm</span>
    <button disabled={v===max} aria-label={'Zwiększ — '+label} onClick={()=>set(v+step)}><Icon name="plus" size={14}/></button>
   </div>
   <div className="scrubber" style={{'--progress':percent}}>
    <input id={name} type="range" min={min} max={max} step={step} value={v} aria-valuetext={v+' cm'} onChange={e=>set(+e.target.value)}/>
    <div className="graduations" aria-hidden="true">
     {Array.from({length:count+1},(_,i)=><i key={i} className={i<=chosen?'past':''}/>)}
     <span className="measure-mark"/>
    </div>
   </div>
 </div>
}

async function copyText(value,button){
 try{await navigator.clipboard.writeText(value);return true}
 catch{
   const temp=document.createElement('textarea')
   temp.className='copy-source';temp.readOnly=true;temp.value=value
   const host=button.closest('dialog')||document.body
   host.append(temp)
   try{temp.select();return document.execCommand('copy')}
   catch{return false}
   finally{temp.remove();button.focus({preventScroll:true})}
 }
}

// Watermelon UI · Copy Confirm. A fixed-size label swaps without shifting adjacent text.
export function CopyButton({value,label='Kopiuj kod',className='copy-code'}){
 const [status,setStatus]=useState('')
 useEffect(()=>{
  if(!status)return
  const timer=setTimeout(()=>setStatus(''),status==='done'?1900:6000)
  return ()=>clearTimeout(timer)
 },[status])
 useEffect(()=>setStatus(''),[value])
 const copied=status==='done'
 return <>
  <button type="button" className={className+' copy-confirm'} data-copied={copied}
   onClick={async e=>setStatus(await copyText(value,e.currentTarget)?'done':'manual')}>
   <span className="copy-label" aria-live="polite">
    <span aria-hidden={copied}>{label}</span>
    <span aria-hidden={!copied}>Skopiowano</span>
   </span>
   <span className="copy-icon" key={status}><Icon name={copied?'check':'copy'} size={17}/></span>
  </button>
  {status==='manual'&&<label className="copy-manual">Zaznacz i skopiuj ręcznie
    <textarea readOnly value={value} onFocus={e=>e.target.select()}/></label>}
 </>
}

// A silhouette makes the choice legible before the visitor knows the model names.
export function ModelPicker({model,pick,full=false}){
 return <div className={'model-picker'+(full?' names':'')} role="group" aria-label="Wybierz mebel">
  {Object.entries(models).map(([key,{type,name}])=>
   <button key={key} type="button" aria-pressed={model===key} onClick={()=>pick(key)}>
    <svg viewBox="0 0 42 23" width="38" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.38" strokeLinejoin="round">
     {key==='linea'?<>
      <rect x="1" y="4" width="40" height="15" rx="2.1"/><path d="M14.4 4v15M27.6 4v15M4 19v2.5h34V19"/>
     </>:<>
      <rect x="1" y="3" width="40" height="3" rx="1.5"/><path d="M7 6v15h7V6M28 6v15h7V6M10.5 6v15M31.5 6v15"/>
     </>}
    </svg>
    <span>{type}{full?' '+name:''}</span>
   </button>)}
 </div>
}
