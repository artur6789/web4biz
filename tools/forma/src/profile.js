// Centimetres. Use the same profile for the animated model, the plan and the PDF.
export const radius = 4.8
export const panel = 2
export const plinth = 8
const gap = .4

// The two outside ends follow the case. Where fronts meet the joints stay straight.
export function fronts({w,h,n}) {
 const pitch = (w-2*panel)/n, inset = panel+gap/2
 return Array.from({length:n}, (_,i)=>({
   x:inset+i*pitch, y:inset, width:pitch-gap, height:h-plinth-2*inset,
   left:i===0 ? radius-inset : .18,
   right:i===n-1 ? radius-inset : .18
 }))
}

export function outline({x=0,y=0,width,height,left=radius,right=radius}) {
 const end=x+width, bottom=y+height
 return `M${x} ${y+left}
   a${left} ${left} 0 0 1 ${left} ${-left} H${end-right}
   a${right} ${right} 0 0 1 ${right} ${right} V${bottom-right}
   a${right} ${right} 0 0 1 ${-right} ${right} H${x+left}
   a${left} ${left} 0 0 1 ${-left} ${-left} Z`
}

// Both the elevation and the rendered table use these pedestal centres.
export function supports({w}) {
 return {r:20,centres:[w*.23,w*.77]}
}
function tableElevation(c,sideView){
 const {r,centres}=supports(c)
 const t=c.thickness, w=sideView?c.d:c.w
 const paths=[outline({width:w,height:t,left:t/2,right:t/2})]
 for(const x of sideView?[w/2]:centres){
  paths.push(`M${x-r} ${t}v${c.h-t}h${2*r}V${t}`)
  if(c.fluted)for(let i=-9;i<=9;i++){
   paths.push(`M${x+r*Math.sin(i*Math.PI/21)} ${t}V${c.h}`)
  }
 }
 return {profile:paths.join(' ')}
}

export function elevation(c,sideView) {
 if(c.model==='onda')return tableElevation(c,sideView)
 const w=sideView?c.d:c.w, H=c.h-plinth, inset=sideView?5:6
 // A side elevation sees the straight edge running along the depth of the case.
 const body=sideView ? `M0 0 H${w} V${H} H0 Z` : outline({width:w,height:H})
 const foot=`M${inset} ${H} h${w-inset*2} v${plinth} H${inset} Z`
 const drawers=sideView?[]:fronts(c)
 const handles=c.pull?drawers.map(f=>`M${f.x+f.width/2-7} 8 h14 v1.6 h-14 Z`).join(' '):''
 return {profile:[body,foot,...drawers.map(outline)].join(' '),handles}
}
