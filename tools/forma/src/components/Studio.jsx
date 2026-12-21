import {useEffect,useRef,useState} from 'react'
import {animate} from 'motion/mini'
import {gsap} from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import Cabinet, {Blueprint} from './Cabinet.jsx'
import Table from './Table.jsx'
import {models,address,asset,woods,photos,pulls,finishes,dimensions,optionsOf,parseCode,codeOf,shareURL} from '../settings'
import {downloadPDF} from '../pdf.js'

import {Header,Icon,Swatches,Range,CopyButton,ModelPicker} from './UI.jsx'
import Footer from './Footer.jsx'

// Keep each shot in its own frame. Decode just the next finish before the dissolve.
function Room({model,wood}){
 const source=(model==='onda'?'onda-':'')+photos[wood]
 const [frames,show]=useState(['orzech'])
 useEffect(()=>{
  if(frames[0]===source)return
  let cancelled=false
  const next=new Image()
  next.src=asset(source+'.webp')
  const ready=()=>{if(!cancelled)show(([current])=>[source,current])}
  next.decode().then(ready,()=>{if(next.naturalWidth)ready()})
  return ()=>{cancelled=true}
 },[source,frames])
 return <div aria-hidden="true">
   {frames.map((name,i)=><div key={name}
     className={'scene '+(name.startsWith('onda-')?'onda':'linea')+(i===0?' visible-shot':'')}>
     <div className="room">
      <img className={i===0?'current':''} fetchPriority={i===0?'high':'low'} alt="" src={asset(name+'.webp')}/>
     </div>
   </div>)}
 </div>
}

function Hero({c:{model,wood},choose,pick}){
 const table=model==='onda'
 const [spot,setSpot]=useState(-1)
 const hero=useRef(null)
 useEffect(()=>{
   if(spot<0)return
   const active=hero.current.querySelector('.spot.open')
   function dismiss(e){if(!active?.contains(e.target))setSpot(-1)}
   function escape(e){
    if(e.key==='Escape'){active?.querySelector('button').focus({preventScroll:true});setSpot(-1)}
   }
   document.addEventListener('keydown',escape)
   document.addEventListener('pointerdown',dismiss)
   document.addEventListener('focusin',dismiss)
   return ()=>{
    document.removeEventListener('keydown',escape)
    document.removeEventListener('pointerdown',dismiss)
    document.removeEventListener('focusin',dismiss)
   }
 },[spot])
 const tips=table?[
  ['Podstawy','Dwie kolumny o średnicy 40 cm. Wybierz powierzchnię gładką lub z pionowymi ryflami.','konfigurator'],
  ['Krawędź blatu','Zaokrąglenie biegnie wzdłuż całego obwodu. Zobacz, jak światło układa się na krawędzi.','detale']
 ]:[['Fronty','Słoje biegną przez wszystkie szuflady. Wybierz gładki front albo dodaj uchwyty.','konfigurator'],['Zaokrąglony narożnik','Miękkie przejście między blatem a bokiem komody. Zobacz je z bliska.','detale']]
 return <section id="model" ref={hero} className={'hero pad '+model}>
   <Room model={model} wood={wood}/>
   <div className="intro">
    <p className="kicker">Kolekcja Forma</p>
    <h1>Meble na<br/>wymiar.</h1>
    <ModelPicker model={model} pick={pick}/>
    <a className="action" href="#konfigurator">Skonfiguruj {table?'stół':'komodę'} <Icon name="arrow"/></a>
   </div>
   {tips.map(([title,text,key],i)=><div key={i} className={'spot s'+i+' '+(spot===i?'open':'')}>
    <button aria-expanded={spot===i} aria-label={title} onClick={()=>setSpot(spot===i?-1:i)}><Icon name={spot===i?'close':'plus'} size={19}/></button>
    {spot===i&&<aside><b>{title}</b><p>{text}</p><a href={'#'+key} onClick={()=>setSpot(-1)}>Zobacz <Icon name="arrow" size={16}/></a></aside>}
   </div>)}
   <div className="hero-bottom">
    <a className="hint" aria-label="Odkryj konstrukcję" href="#konstrukcja"><span><Icon name="down" size={17}/></span><span>Przewiń, aby odkryć</span></a>
    <div className="palette flex items-center"><span aria-live="polite">{woods[wood]}</span><Swatches wood={wood} choose={choose}/></div>
   </div>
 </section>
}

const cabinetSteps=[
 ['Bryła','Trzy fronty tworzą jeden rysunek drewna. Cofnięty cokół unosi komodę nad podłogą.'],
 ['Korpus','Blat i boki mają po 2 cm grubości. Wewnątrz pionowe przegrody oddzielają szuflady.'],
 ['Szuflady','Dwa, trzy lub cztery moduły. Każdy wysuwa się niezależnie, a fronty zachowują równe odstępy.'],
 ['Cokół','Podstawa jest węższa od korpusu o 6 cm po lewej i prawej stronie. Wysokość cokołu wliczamy w wymiar komody.']
]
const tableSteps=[
 ['Bryła','Dwie kolumny podpierają podłużny blat o półokrągłych końcach.'],
 ['Blat','Krawędź jest zaokrąglona na całym obwodzie. Blat może mieć 4, 5 lub 6 cm grubości.'],
 ['Mocowanie','Dwie ukryte płytki łączą blat z podstawami. Po złożeniu widać tylko drewno.'],
 ['Podstawy','Każda kolumna ma 40 cm średnicy. W konfiguratorze wybierzesz gładkie drewno lub pionowe ryfle.']
]
function Story({c:{model,wood}}){
 const table=model==='onda',chapters=table?tableSteps:cabinetSteps
 const Piece=table?Table:Cabinet
 const sample={...models[model].base,wood}
 const ref=useRef(null),animation=useRef(null),[step,set]=useState(0)
 const [target,aim]=useState(null)
 const cursor=target??step
 useEffect(()=>{
   gsap.registerPlugin(ScrollTrigger)
   const scope=ref.current
   const mm=gsap.matchMedia()
   mm.add({normal:'(prefers-reduced-motion: no-preference) and (min-height: 580px)',all:'all'},ctx=>{
    const tl=gsap.timeline({paused:true,defaults:{ease:'power2.inOut'}})
    const at=(part,x,y,duration,start)=>tl.to(scope.querySelectorAll('[data-part='+part+']'),{attr:{transform:'translate('+x+' '+y+')'},duration},start)
    if(table){
     at('top',0,-32,.96,0)
     at('mount',0,-16,.92,1)
     at('column0',-14,0,.92,2)
     at('column1',14,0,.92,2)
    }else{
     at('top',0,-32,.88,0);at('side',-16,0,.8,.15)
     scope.querySelectorAll('[data-part=drawer]').forEach((el,i)=>{
       const z=42-i*3
       tl.to(el,{attr:{transform:'translate('+z*.5+' '+z*.34+')'},duration:.8},1+i*.09)
     })
     at('plinth',0,29,.92,2)
    }
    tl.to({t:0},{t:1,duration:.08},2.92)
    let lastStep=-1
    function sync(){
     const progress=tl.progress()*3
     const index=Math.round(progress)
     if(index!==lastStep){lastStep=index;set(index)}
     scope.style.setProperty('--progress',String(progress))
    }
    tl.eventCallback('onUpdate',sync)
    const trigger=ctx.conditions.normal?ScrollTrigger.create({
     trigger:scope,start:'top top',end:'bottom bottom',animation:tl,scrub:.24
    }):null
    // Resolve rapid arrow presses against the requested stop while the camera catches up.
    let timer
    function release(){if(timer){clearTimeout(timer);timer=null;aim(null)}}
    function settle(){if(timer)waitForScroll()}
    function waitForScroll(){clearTimeout(timer);timer=setTimeout(release,145)}
    window.addEventListener('scroll',settle,{passive:true})
    window.addEventListener('wheel',release,{passive:true})
    window.addEventListener('touchmove',release,{passive:true})
    animation.current=i=>{
     if(trigger){
      aim(i);waitForScroll()
      window.scrollTo({top:trigger.start+(trigger.end-trigger.start)*i/3,behavior:'smooth'})
     }else tl.time(i,false)
    }
    aim(null)
    sync()
    return ()=>{
     clearTimeout(timer)
     window.removeEventListener('scroll',settle)
     window.removeEventListener('wheel',release)
     window.removeEventListener('touchmove',release)
    }
   })
   return ()=>mm.revert()
 },[table])
 return <section id="konstrukcja" className="story" ref={ref}>
   <div className="pin pad">
    <div className="story-heading"><p className="kicker">{models[model].type} {models[model].name} / Konstrukcja</p><h2>Od środka.</h2></div>
    <div className="explosion"><Piece story id="story" c={sample}/></div>
    <div className="steps">
     <div className="flex items-baseline gap-4"><span className="number">0{step+1} / 04</span><h3 aria-live="polite">{chapters[step][0]}</h3></div>
     <p key={step}>{chapters[step][1]}</p>
     <div className="story-bar">
     <div className="track flex gap-2" role="group" aria-label="Etapy konstrukcji">{chapters.map(([s],i)=><button onClick={()=>animation.current?.(i)} key={s} aria-label={s} aria-pressed={step===i} style={{'--stage':i}}></button>)}</div>
      <button className="chapter prev" aria-label="Poprzedni etap" disabled={cursor===0} onClick={()=>animation.current?.(cursor-1)}><Icon name="arrow" size={17}/></button>
      <button className="chapter" aria-label="Następny etap" disabled={cursor===3} onClick={()=>animation.current?.(cursor+1)}><Icon name="arrow" size={17}/></button>
     </div>
    </div>
   </div>
 </section>
}
function Detail({table}){
 if(table)return <section id="detale" className="detail pad table-detail">
  <img loading="lazy" src={asset('onda-detal.webp')} alt="Zaokrąglona krawędź orzechowego blatu Onda i pionowe ryfle podstawy"/>
  <div><p className="kicker">Stół Onda / Detale</p><h2>Rytm<br/>drewna.</h2>
  <p className="lead">Na zaokrąglonej krawędzi blatu światło układa się w jedną linię. Na ryflowanej podstawie rozdziela się na wąskie pasma.</p>
  <a className="link" href="#konfigurator">Wybierz wykończenie <Icon name="down" size={17}/></a></div>
 </section>
 return <section id="detale" className="detail pad">
  <img loading="lazy" src={asset('detal.webp')} alt="Zaokrąglony narożnik i otwarta szuflada z drewnianym połączeniem na jaskółczy ogon"/>
  <div><p className="kicker">Komoda Linea / Detale</p><h2>Na styku<br/>dwóch desek.</h2>
  <p className="lead">Boki szuflad łączymy na jaskółczy ogon. Zazębiające się fragmenty drewna widać dopiero po wysunięciu szuflady.</p>
  <a className="link" href="#konfigurator">Wybierz wykończenie <Icon name="down" size={17}/></a></div>
 </section>
}
function Options({label,items,selected,pick}){
 return <fieldset><legend>{label}</legend><div className="choices">{items.map((item,i)=><button key={i} aria-pressed={selected===i} onClick={()=>pick(i)}>{item}</button>)}</div></fieldset>
}
function Builder({c,update,quote,share,pick}){
 const table=c.model==='onda'
 const {name,base,type}=models[c.model]
 const [line,setLine]=useState(false),[open,setOpen]=useState(false),[expanded,expand]=useState(false),[working,work]=useState(false),[error,setError]=useState(false)
 const stage=useRef(null)
 useEffect(()=>{setLine(false);setOpen(false);expand(false);setError(false)},[c.model])
 useEffect(()=>{
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)animate(stage.current,{opacity:[.5,1]},{duration:.27})
 },[line,c.pull,c.wood,c.n,c.thickness,c.fluted,table&&open])
 async function pdf(){
  work(true);setError(false)
  try{await downloadPDF(c)}catch(e){console.error(e);setError(true)}finally{work(false)}
 }
 return <section className="builder pad" id="konfigurator">
  <div className="builder-heading">
    <div><p className="kicker">Konfigurator</p><h2>Dopasuj mebel.</h2></div>
    <ModelPicker model={c.model} full pick={pick}/>
  </div>
  <div className="layout">
   <div className="preview">
    <div className="switch flex" role="group" aria-label="Widok">
     <button aria-pressed={!line} onClick={()=>setLine(false)}><Icon name="cube" size={16}/> Podgląd</button>
     <button aria-pressed={line} onClick={()=>setLine(true)}><Icon name="ruler" size={16}/> Wymiary</button>
    </div>
    <div className="stage" ref={stage}>{line?<Blueprint c={c}/>:table?<Table c={c} overhead={open} id="config"/>:<Cabinet c={c} opened={open} id="config"/>}</div>
    <div className="under"><span>{dimensions(c)}</span>{!line&&<button onClick={()=>setOpen(!open)} aria-pressed={open}>{table?(open?'Perspektywa':'Widok z góry'):(open?'Zamknij szuflady':'Wysuń szuflady')} <Icon name={table?'cube':open?'minus':'plus'} size={15}/></button>}</div>
   </div>
   <div className="controls">
    <div className="flex items-center justify-between gap-2"><h3>{type} {name}</h3><button className="reset link" onClick={()=>{update(base);setLine(false);setOpen(false);expand(false)}}><Icon name="reset" size={15}/> Przywróć</button></div>
    <div className="finish"><span>{woods[c.wood]}</span><Swatches wood={c.wood} choose={wood=>update({wood})}/></div>
    <Range name="w" label={table?"Długość":"Szerokość"} c={c} update={update}/>
    <button className="extra" aria-expanded={expanded} onClick={()=>expand(!expanded)}><Icon name={expanded?'minus':'plus'} size={15}/>Wysokość i {table?'szerokość':'głębokość'}</button>
    {expanded&&<><Range name="h" label="Wysokość" c={c} update={update}/><Range name="d" label={table?"Szerokość":"Głębokość"} c={c} update={update}/></>}
    {table?<><Options label="Grubość blatu" items={['4 cm','5 cm','6 cm']} selected={c.thickness-4} pick={i=>update({thickness:i+4})}/>
    <Options label="Podstawy" items={finishes} selected={c.fluted} pick={fluted=>update({fluted})}/></>:<>
    <Options label="Liczba szuflad" items={[2,3,4]} selected={c.n-2} pick={i=>update({n:i+2})}/>
    <Options label="Uchwyty" items={pulls} selected={c.pull} pick={pull=>update({pull})}/></>}
    <button className="action full" onClick={quote}>Zapytaj o wycenę <Icon name="up"/></button>
    <div className="export flex justify-between"><button className="link" disabled={working} onClick={pdf}><Icon name="pdf" size={18}/>{working?'Przygotowuję…':'Pobierz PDF'}</button><button className="link" onClick={share}><Icon name="share" size={18}/>Udostępnij projekt</button></div>
    {error&&<p role="alert">Nie udało się utworzyć PDF. Spróbuj ponownie.</p>}
   </div>
  </div>
 </section>
}
function Panel({mode,c,close,update}){
 const ref=useRef(null)
 const [note,setNote]=useState(''),[msg,message]=useState(''),[load,read]=useState('')
 const sharing=mode==='share',url=shareURL(c)
 const {name,type}=models[c.model]
 const selected=optionsOf(c).map(([label,value])=>label+': '+value).join(' · ')
 const spec=type+' '+name+' · '+woods[c.wood]+'\n'+dimensions(c)+' · '+selected+'\nKod projektu: '+codeOf(c)
 const inquiry='Dzień dobry,\nproszę o wycenę '+(c.model==='onda'?'stołu':'komody')+' w poniższej konfiguracji.\n\n'+spec+(url?'\n'+url:'')+'\n\n'+note.trim()
 useEffect(()=>{
   const el=ref.current,opener=document.activeElement
   el.showModal()
   const original=document.body.style.overflow
   document.body.style.overflow='hidden'
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)animate(el,{opacity:[0,1],transform:['translateY(12px)','translateY(0px)']},{duration:.26})
   return ()=>{el.close();document.body.style.overflow=original;opener?.focus({preventScroll:true})}
 },[])
 return <dialog aria-labelledby="modal-title" ref={ref} onCancel={close} onClick={e=>{if(e.target===ref.current)close()}}>
  <div className="dialog-inner">
   <button className="close" aria-label="Zamknij" onClick={close}><Icon name="close"/></button>
   <div className="kicker">Forma / {type} {name}</div>
   <h2 id="modal-title">{sharing?'Twój projekt':'Zapytaj o wycenę'}</h2>
   <p className="spec">{spec}</p>
   {sharing?<>
    <label>{url?'Link do projektu':'Kod do wczytania na innym urządzeniu'}<input readOnly value={url||codeOf(c)} onFocus={e=>e.target.select()}/></label>
    <CopyButton value={url||codeOf(c)} label={url?'Kopiuj link':'Kopiuj kod'} className="action full"/>
    <form onSubmit={e=>{e.preventDefault();const val=parseCode(load);if(!val){message('Sprawdź kod projektu. Użyj kodu L1- dla komody lub O2- dla stołu.');return}update(val);close()}}>
     <label>Wczytaj inny projekt<input value={load} onChange={e=>read(e.target.value)} placeholder="Wklej kod L1-… lub O2-…"/></label>
     <button className="link" type="submit">Wczytaj konfigurację <Icon name="arrow" size={16}/></button>
    </form>
   </>:<>
     <label>Uwagi do wyceny (opcjonalnie)<textarea rows="3" maxLength="400" value={note} onChange={e=>setNote(e.target.value)} placeholder="Np. miejscowość dostawy lub pytanie o materiał"/></label>
     <p className="fine">Projekt demonstracyjny web4biz. Otworzymy szkic e-maila z konfiguracją do {address}. Zdecydujesz o wysyłce w swojej poczcie.</p>
     <a className="action full" href={'mailto:'+address+'?subject='+encodeURIComponent('FORMA — wycena / '+type+' '+name)+'&body='+encodeURIComponent(inquiry)}>Otwórz e-mail <Icon name="up"/></a>
     <CopyButton value={inquiry} label="Kopiuj treść zapytania" className="link"/>
   </>}
   <p role="status">{msg}</p>
  </div>
 </dialog>
}
export default function Studio(){
 const [model,pick]=useState('linea'),[mode,panel]=useState('')
 const [drafts,save]=useState(()=>Object.fromEntries(Object.entries(models).map(([key,m])=>[key,m.base])))
 const c=drafts[model]
 function update(change){
  const key=change.model||model
  save(old=>({...old,[key]:{...old[key],...change}}))
  if(key!==model)pick(key)
 }
 const quote=()=>panel('quote')
 useEffect(()=>{
  const params=new URLSearchParams(location.search)
  const incoming=parseCode(params.get('linea')||params.get('onda'))
  if(incoming)update(incoming)
  const start=location.hash.slice(1)
  if(start)requestAnimationFrame(()=>document.getElementById(start)?.scrollIntoView({behavior:'instant'}))
 },[])
 useEffect(()=>{
   const url=new URL(location.href)
   if(/^https?:$/.test(url.protocol)&&Object.keys(models).some(k=>url.searchParams.has(k))){
     for(const key of Object.keys(models))url.searchParams.delete(key)
     url.searchParams.set(model,codeOf(c))
     const timer=setTimeout(()=>{url.hash=location.hash;history.replaceState(history.state,'',url)},120)
     return ()=>clearTimeout(timer)
   }
 },[c])
 // Expanding the builder moves the mark in the footer, including after a model switch.
 useEffect(()=>{
   let frame
   const ro=new ResizeObserver(()=>{
    cancelAnimationFrame(frame)
    frame=requestAnimationFrame(()=>ScrollTrigger.refresh())
   })
   ro.observe(document.querySelector('main'))
   return ()=>{ro.disconnect();cancelAnimationFrame(frame)}
 },[])
 const choose=wood=>update({wood})
 return <>
  <a href="#konfigurator" className="skip">Przejdź do konfiguratora</a>
  <Header quote={quote} model={model}/>
  <main>
   <Hero c={c} choose={choose} pick={pick}/>
   <Story key={'story-'+model} c={c}/>
   <Detail table={model==='onda'}/>
   <Builder c={c} update={update} pick={pick} quote={quote} share={()=>panel('share')}/>
  </main>
  <Footer c={c} choose={choose}/>
  {mode&&<Panel mode={mode} c={c} close={()=>panel('')} update={update}/>}
 </>
}
