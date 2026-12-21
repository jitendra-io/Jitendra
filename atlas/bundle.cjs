const fs=require('node:fs')
let html=fs.readFileSync('dist/index.html','utf8')
for(const file of fs.readdirSync('dist/assets')){
 const source=fs.readFileSync('dist/assets/'+file,'utf8')
 if(file.endsWith('.css'))html=html.replace(/<link rel="stylesheet"[^>]*>/,()=>'<style>'+source+'</style>')
 if(file.endsWith('.js'))html=html.replace(/<script type="module".*?<\/script>/,()=>'<script type="module">'+source.replaceAll('</script','<\\/script')+'</script>')
}
fs.writeFileSync('Portfolio.html',html)
