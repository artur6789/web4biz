import {elevation} from './profile'
import {address,woods,models,optionsOf,dimensions,codeOf} from './settings'

// One self-contained A4 sheet, rendered locally with Polish glyphs.
function toPDF(jpg,w,h){
 const chunks=[],offsets=[]
 let pos=0
 function add(data){
   const b=typeof data==='string'?new TextEncoder().encode(data):data
   pos+=b.length;chunks.push(b)
 }
 function object(n,data){offsets[n]=pos;add(n+' 0 obj\n'+data+'\nendobj\n')}
 add('%PDF-1.4\n')
 object(1,'<< /Type /Catalog /Pages 2 0 R >>')
 object(2,'<< /Type /Pages /Count 1 /Kids [3 0 R] >>')
 object(3,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Img 5 0 R >> >> /Contents 4 0 R >>')
 const cmd='q 595 0 0 842 0 0 cm /Img Do Q'
 object(4,'<< /Length '+cmd.length+' >>\nstream\n'+cmd+'\nendstream')
 offsets[5]=pos
 add('5 0 obj\n<< /Type /XObject /Subtype /Image /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Width '+w+' /Height '+h+' /Length '+jpg.length+' >>\nstream\n')
 add(jpg);add('\nendstream\nendobj\n')
 const xref=pos
 add('xref\n0 6\n0000000000 65535 f\r\n')
 for(let n=1;n<6;n++)add(String(offsets[n]).padStart(10,'0')+' 00000 n\r\n')
 add('trailer\n<< /Root 1 0 R /Size 6 >>\nstartxref\n'+xref+'\n%%EOF')
 return new Blob(chunks,{type:'application/pdf'})
}
export async function downloadPDF(c){
 const {name,type,number}=models[c.model]
 await document.fonts.ready
 const page=document.createElement('canvas')
 page.width=1785;page.height=2526
 const ctx=page.getContext('2d')
 ctx.scale(3,3)
 function text(str,x,y,size,weight=450,right=false){
  ctx.fillStyle='#25231e';ctx.textAlign=right?'right':'left'
  ctx.font=weight+' '+size+'px Forma, Arial';ctx.fillText(str,x,y)
 }
 function rule(y){ctx.fillStyle='#aea99e';ctx.fillRect(40,y,515,.55)}
 ctx.fillStyle='#faf9f5';ctx.fillRect(0,0,595,842)
 text('F O R M A',40,50,16,750);text('KARTA PROJEKTU     /     '+number,555,50,9,600,true);rule(68)
 ctx.font='58px Linea,serif';ctx.textAlign='left';ctx.fillStyle='#25231e';ctx.fillText(name,40,137)
 text(type+' na wymiar',555,134,13,550,true)
 const {w,h,d}=c,k=Math.min(408/(w+d),152/h)
 const x=(595-(w+d)*k-38)/2,y=270-h*k/2
 ctx.strokeStyle='#312e28';ctx.lineWidth=.85
 for(const [i,v] of [w,d].entries()){
   const l=x+i*(w*k+38)
   const {profile,handles}=elevation(c,i)
   ctx.save();ctx.translate(l,y);ctx.scale(k,k);ctx.lineWidth=.85/k
   ctx.stroke(new Path2D(profile))
   if(handles)ctx.fill(new Path2D(handles))
   ctx.restore()
   ctx.fillRect(l,y-12,v*k,.5);ctx.fillRect(l,y-16,.5,8);ctx.fillRect(l+v*k,y-16,.5,8)
   text(v+' cm',l+v*k/2-14,y-20,10)
   text(i?'Bok':'Front',l+v*k/2-10,y+h*k+19,10)
 }
 ctx.save();ctx.translate(x-12,y+h*k);ctx.rotate(-Math.PI/2)
 ctx.fillRect(0,0,h*k,.55);ctx.fillRect(0,-4,.55,8);ctx.fillRect(h*k,-4,.55,8)
 text(h+' cm',h*k/2-12,-6,10);ctx.restore()
 const rows=[[c.model==='onda'?'Wymiary (dł. × wys. × szer.)':'Wymiary (szer. × wys. × gł.)',dimensions(c)],['Drewno',woods[c.wood]],...optionsOf(c),['Kod projektu',codeOf(c)]]
 rows.forEach(([a,b],i)=>{const t=405+i*53;rule(t);text(a,40,t+32,12);text(b,555,t+32,13,650,true)})
 rule(670);text('Projekt koncepcyjny. Rysunek poglądowy do wyceny.',40,707,11)
 text('Wczytaj kod projektu w konfiguratorze, aby wrócić do ustawień.',40,726,11)
 rule(774);text('FORMA     /     web4biz.pl',40,798,10,700);text(address,555,798,10,500,true)
 const jpeg=await new Promise(resolve=>page.toBlob(resolve,'image/jpeg',.95))
 const url=URL.createObjectURL(toPDF(new Uint8Array(await jpeg.arrayBuffer()),page.width,page.height))
 const link=document.createElement('a')
 link.href=url;link.download='FORMA-'+codeOf(c)+'.pdf';document.body.append(link);link.click();link.remove()
 setTimeout(()=>URL.revokeObjectURL(url),60000)
}
