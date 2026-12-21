// The demo opens an editable draft. Set this address before a production rollout.
export const address = 'kontakt@web4biz.pl'
export const woods=['Orzech amerykański','Dąb naturalny','Dąb czarny']
export const photos=['orzech','dab','czarny']
export const pulls=['Bez uchwytów','Mosiądz','Czerń']
export const finishes=['Gładkie','Ryflowane']

// The order of the fields in each schema is also the wire format of its share code.
const wood=[0,2,1]
export const models={
 linea:{
  name:'Linea',type:'Komoda',number:'01',prefix:'L1',
  base:{model:'linea',w:180,h:60,d:45,n:3,wood:0,pull:0},
  limits:{w:[120,240,5],h:[50,75,5],d:[35,55,5],n:[2,4,1],wood,pull:[0,2,1]}
 },
 onda:{
  name:'Onda',type:'Stół',number:'02',prefix:'O2',
  base:{model:'onda',w:200,h:75,d:95,thickness:5,wood:0,fluted:1},
  limits:{w:[160,260,5],h:[72,80,1],d:[85,110,5],thickness:[4,6,1],wood,fluted:[0,1,1]}
 }
}
export function codeOf(c){
 const {prefix,limits}=models[c.model]
 return [prefix,...Object.keys(limits).map(key=>c[key])].join('-')
}
export const dimensions = c=>[c.w,c.h,c.d].join(' × ')+' cm'
export function optionsOf(c){
 return c.model==='onda'
  ? [['Grubość blatu',c.thickness+' cm'],['Podstawy',finishes[c.fluted]]]
  : [['Liczba szuflad',String(c.n)],['Uchwyty',pulls[c.pull]]]
}
export function parseCode(raw) {
 const parts=raw?.trim().toUpperCase().split('-')
 if(!parts)return null
 const prefix=parts.shift()
 const schema=Object.values(models).find(m=>m.prefix===prefix)
 if(!schema||parts.length!==Object.keys(schema.limits).length)return null
 const c={model:schema.base.model}
 for(const [key,[a,b,step]] of Object.entries(schema.limits)){
   const str=parts.shift(),v=Number(str)
   if(!/^\d+$/.test(str)||v<a||v>b||(v-a)%step)return null
   c[key]=v
 }
 return c
}
export function shareURL(c){
 const url=new URL(location.href)
 if(!/^https?:$/.test(url.protocol))return ''
 url.search='';url.searchParams.set(c.model,codeOf(c));url.hash='konfigurator'
 return url.href
}
export const asset=(file)=>globalThis.formaFiles?.[file] || './'+file
