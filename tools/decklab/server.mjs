// DECKLAB. Node.js >= 22, no dependencies. Single-user localhost server.
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
const html = await readFile(new URL('../../demos/decklab/index.html', import.meta.url))
const port = Number(process.env.PORT || 3000)
const token = process.env.OPENAI_API_KEY?.trim()
const model = process.env.OPENAI_IMAGE_MODEL || 'gpt-image-2.5-flare'
const tall = /^gpt-image-2\.5-(flare|sunburst)$/.test(model)
const styles = new Map([
 ['Napis','a typographic screen print. Treat the brief as exact lettering'],
 ['Kreskówka','an original cartoon illustration'], ['Zwierzę','illustrated wildlife'],
 ['Future','original futuristic art'], ['Jedzenie','playful food illustration'],
 ['Gry','original video game inspired artwork'], ['Muzyka','music poster art'],
 ['Abstrakcja','graphic abstract patterns']
])
let uses = [], working = false
const app = createServer(async (req,res)=>{
 res.setHeader('Cache-Control','no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('X-Frame-Options','DENY')
 res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data: blob:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
 function reply(code,data){
   res.writeHead(code,{'Content-Type':'application/json; charset=utf-8'})
   res.end(JSON.stringify(data))
 }
 const host=req.headers.host
 if(!['127.0.0.1:'+port,'localhost:'+port].includes(host))return reply(403,{})
 if(req.method==='GET'){
   if(req.url==='/'||req.url==='/index.html'){
     res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'})
     return res.end(html)
   }
   if(req.url==='/api/status')return reply(200,{enabled:!!token})
 }
 if(req.method!=='POST'||req.url!=='/api/generate')return reply(404,{})
 if(req.headers.origin!=='http://'+host)return reply(403,{})
 if(!token)return reply(503,{})
 if(req.headers['content-type']?.split(';')[0]!=='application/json')return reply(415,{})
 let body
 try{
   const chunks=[]
   let size=0
   for await (const chunk of req){
     size+=chunk.length
     if(size>3072)return reply(413,{})
     chunks.push(chunk)
   }
   body=JSON.parse(Buffer.concat(chunks).toString())
 }catch{return reply(400,{})}
 const {style,prompt}=body || {}
 if(!styles.has(style)||typeof prompt!=='string'||!prompt.trim()||prompt.length>240)return reply(400,{})
 const now=Date.now()
 uses=uses.filter(t=>now-t<3600000)
 if(working||uses.length>=8)return reply(429,{})
 uses.push(now)
 working=true
 try{
   const request={
     model, n:1, quality:'medium', size:tall?'768x2256':'1024x1536', output_format:'png',
     prompt:[
      'Design original full-bleed vertical artwork for a skateboard underside. Return ONLY flat, edge-to-edge art. No deck outline, product mockup, wheels, trucks, mounting holes, extra branding, signatures, or frame.',
      'Style: '+styles.get(style)+'. Large distinct silhouette, strong contrast, clean print-ready composition. Portrait, readable from top to bottom.',
      'Keep essential art and any requested lettering within the middle '+(tall?'64%':'32%')+' of the width and middle 42% of the height. Continue expressive background, texture and secondary details all the way to every edge. No text unless requested. Preserve spelling.',
      'Creative brief (Polish): '+prompt.trim()
     ].join('\n')
   }
   const response=await fetch('https://api.openai.com/v1/images/generations',{
     method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
     body:JSON.stringify(request),signal:AbortSignal.timeout(180000)
   })
   if(!response.ok){
     console.warn('OpenAI HTTP',response.status,'request id',response.headers.get('x-request-id'))
     return reply(response.status===429?429:502,{})
   }
   const image=(await response.json()).data?.[0]?.b64_json
   if(!image)return reply(502,{})
   return reply(200,{image})
 }catch{return reply(502,{})}
 finally{working=false}
})
app.listen(port,'127.0.0.1',()=>console.log('DECKLAB http://127.0.0.1:'+port))

