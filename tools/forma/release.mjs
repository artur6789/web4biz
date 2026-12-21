import fs from 'node:fs'
import {build} from 'esbuild'

// The web build can live in any subdirectory.
const html=fs.readFileSync('dist/index.html','utf8').replaceAll('"/static/', '"./static/')
fs.writeFileSync('dist/index.html',html)

// Use the same client bundle for file:// without cross-origin module imports.
const script=/<script type="module" src="(.+?)"><\/script>/
const entry=html.match(script)?.[1]
if (!entry) throw Error('Brak modułu klienta w wygenerowanym HTML')
const js=await build({entryPoints:['dist/'+entry],bundle:true,format:'iife',minify:true,write:false})
const data=(name,mime)=>'data:'+mime+';base64,'+fs.readFileSync('public/'+name,'base64')
const files=Object.fromEntries(fs.readdirSync('public').filter(n=>n.endsWith('.webp')).map(file=>[file,data(file,'image/webp')]))
const fonts=fs.readFileSync('public/fonts.css','utf8').replace(/\.\/([\w-]+\.woff2)/g,(_,name)=>data(name,'font/woff2'))
const inline='window.formaFiles='+JSON.stringify(files)+';\n'+js.outputFiles[0].text.replaceAll('</script','<\\/script')
const page=html.replace(script,'')
 .replace('<link rel="stylesheet" href="./fonts.css">',()=>'<style>'+fonts+'</style>')
 .replace('./znak.svg',()=>data('znak.svg','image/svg+xml'))
 .replace(/\.\/([\w-]+\.webp)/g,(_,name)=>files[name])
 .replace('</body>',()=>'<script>'+inline+'</script></body>')
fs.writeFileSync('FORMA-Kolekcja.html',page)
const notices=['react/LICENSE','react-dom/LICENSE','scheduler/LICENSE','tailwindcss/LICENSE','framer-motion/LICENSE.md','motion/LICENSE.md','motion-dom/LICENSE.md','motion-utils/LICENSE.md']
 .map(n=>n.split('/')[0]+'\n'+fs.readFileSync('node_modules/'+n,'utf8')).join('\n\n')
const licenses=notices+'\n\nGSAP — https://gsap.com/standard-license\n\n'+fs.readFileSync('public/fonts-license.txt','utf8')
fs.writeFileSync('dist/licenses.txt',licenses)
fs.appendFileSync('FORMA-Kolekcja.html','\n<!--\n'+licenses.replaceAll('--','- -')+'\n-->')
