const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
function moduleArt(y,name,top,left,right){
return '<g class="layer '+name+'"><g transform="translate(250 '+y+')" stroke="#20201e" stroke-width="1.6" stroke-linejoin="round">'+
'<path fill="'+left+'" d="M-164 0L0 82V117L-164 35Z"/><path fill="'+right+'" d="M164 0L0 82V117L164 35Z"/>'+
'<path fill="'+top+'" d="M-164 0L0 -82L164 0L0 82Z"/>'+
'<g transform="matrix(1 .5 0 1 -151 16)" stroke="none">'+repeat(3,i=>'<circle class="led" style="animation-delay:-'+i*.6+'s" cx="'+i*11+'" cy="2" r="3" fill="'+(name==='middle'?'white':'#ff591e')+'"/>')+
'<rect x="58" width="74" height="5" rx="2" fill="#242420"/></g>'+
'<g transform="matrix(1 -.5 0 1 21 80)">'+repeat(24,i=>'<path d="M'+i*5+' 0v18"/>')+'</g>'+
(name==='top'?'<g transform="matrix(1 .5 -1 .5 0 0)"><rect x="-70" y="-70" width="140" height="140" rx="6" fill="none" stroke="#aaa99f"/>'+repeat(4,i=>'<g transform="rotate('+90*i+')">'+repeat(13,j=>'<path stroke="#88887e" d="M'+(j*9-54)+' -63v12"/>')+'<circle cx="-72" cy="-72" r="3"/></g>')+'<rect x="-49" y="-49" width="98" height="98" rx="7" fill="#20201e"/><path d="M-34 19l20-38h12l-20 38zm21 0L7-19h12L-1 19zm21 0l20-38h12L20 19z" fill="#ff581a" stroke="none"/></g>':'')+'</g></g>'
}
const art=document.querySelector('#art')
art.innerHTML='<path d="M70 360L250 270L430 360L250 450Z" fill="#deddd5"/><path stroke="#82817a" fill="none" stroke-dasharray="4 5" d="M86 56V365M414 56V365M250 15V455M24 150L476 376M24 376L476 150"/>'+
moduleArt(333,'bottom','#acaca4','#777872','#50514e')+moduleArt(224,'middle','#ff804a','#ff571d','#df420d')+moduleArt(115,'top','#faf9f3','#deded6','#b9bab1')
document.querySelector('button').onclick=function(){
const closed=art.classList.toggle('closed')
this.textContent=closed?'Expand +':'Collapse −'
this.setAttribute('aria-pressed',closed)
}
function entry(title,label,copy,tags,link,date=''){
return '<details><summary><time>'+date+'</time><strong>'+title+'</strong><em>'+label+'</em></summary><p><b>'+label+'</b><br>'+copy+'</p><div>'+tags.map(t=>'<mark>'+t+'</mark>').join('')+'</div>'+(link?'<a href="'+link+'">'+(link.includes('github')?'GitHub profile':'Visit site')+' ↗</a>':'')+'</details>'
}
function render(items){return items.map((p,i)=>entry(p.title,p.subtitle,p.description,p.tech,p.link,'0'+(i+1))).join('')}
document.querySelector('#list').innerHTML=render([...projects.slice(0,4),...projects.slice(8)])
document.querySelector('#skills').innerHTML=render(projects.slice(4,8))
document.querySelector('#historyList').innerHTML=journey.reverse().map(j=>entry(j.role,j.org,j.summary,j.tags,null,j.period)).join('')
