/* Matukio (Habari + Picha) — homepage strip + combined page */
(function(){
'use strict';
var M=['Januari','Februari','Machi','Aprili','Mei','Juni','Julai','Agosti','Septemba','Oktoba','Novemba','Desemba'];
var INF='<svg viewBox="0 0 200 100" width="120" height="60" fill="none" stroke="#febd02" stroke-width="9" opacity=".9" aria-hidden="true"><path d="M100,50 C100,72 82,90 60,90 C38,90 20,72 20,50 C20,28 38,10 60,10 C82,10 100,28 100,50 C100,72 118,90 140,90 C162,90 180,72 180,50 C180,28 162,10 140,10 C118,10 100,28 100,50 Z"/></svg>';
function $(id){return document.getElementById(id);}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function fmt(d){var x=new Date(d+'T00:00:00');return {day:x.getDate(),mon:M[x.getMonth()].slice(0,3).toUpperCase(),year:x.getFullYear(),full:x.getDate()+' '+M[x.getMonth()]+' '+x.getFullYear()};}
function media(p){return p.image?'<img src="'+esc(p.image)+'" alt="'+esc(p.title)+'" loading="lazy">':'<div class="hb-ph">'+INF+'</div>';}
function card(p,i,lead){
  var d=fmt(p.date);
  return '<a class="hb-card'+(lead?' hb-lead':'')+'" style="--i:'+i+'" href="matukio.html#s-'+esc(p.id)+'">'+
    '<div class="hb-media">'+media(p)+'<span class="hb-cat">'+esc(p.category)+'</span><span class="hb-date"><b>'+d.day+'</b>'+d.mon+' '+d.year+'</span></div>'+
    '<div class="hb-body"><h3>'+esc(p.title)+'</h3><p>'+esc(p.summary)+'</p><span class="hb-more">Soma zaidi &rarr;</span></div></a>';
}
function load(cb){
  fetch('data/habari.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error();return r.json();})
  .then(function(j){var a=(j.posts||j).slice();a.sort(function(x,y){return y.date<x.date?-1:y.date>x.date?1:0;});cb(a);})
  .catch(function(){cb(null);});
}
var empty='<p class="hb-empty">Habari mpya zinakuja hivi karibuni. Tufuate TikTok na Instagram kwa taarifa za papo hapo.</p>';

/* Homepage strip */
var strip=$('habariStrip');
if(strip){load(function(a){
  var sec=$('habari');
  if(!a||!a.length){if(sec)sec.style.display='none';return;}
  strip.innerHTML=a.slice(0,3).map(function(p,i){return card(p,i,i===0);}).join('');
});}

/* Matukio page */
var pg=$('mtPage');
if(!pg)return;
var posts=[],cat='Zote',tab='zote';
var list=$('habariList'),filters=$('habariFilters'),modal=$('hbModal'),panel=$('hbPanel');
var btns=[].slice.call(document.querySelectorAll('.mt-tab')),thumb=$('mtThumb');

function offsets(){
  var h=$('siteHeader'),top=0,pad=0;
  if(h){var pos=getComputedStyle(h).position;if(pos==='fixed'||pos==='sticky')top=h.offsetHeight;if(pos==='fixed')pad=h.offsetHeight;}
  var s=document.documentElement.style;s.setProperty('--mt-top',top+'px');s.setProperty('--mt-pad',pad+'px');
}
function moveThumb(){
  var b=document.querySelector('.mt-tab.on');if(!b||!thumb)return;
  thumb.style.width=b.offsetWidth+'px';thumb.style.transform='translateX('+b.offsetLeft+'px)';
}
function hashFor(t){return t==='zote'?location.pathname+location.search:'#'+t;}
function setTab(t,scroll){
  tab=t;
  $('sehemu-habari').hidden=(t==='picha');
  $('sehemu-picha').hidden=(t==='habari');
  btns.forEach(function(b){var on=b.getAttribute('data-tab')===t;b.classList.toggle('on',on);b.setAttribute('aria-selected',on);});
  moveThumb();
  if(!/^#s-/.test(location.hash))history.replaceState(null,'',hashFor(t));
  if(scroll)$('mtContent').scrollIntoView({behavior:'smooth',block:'start'});
}
btns.forEach(function(b){b.addEventListener('click',function(){setTab(b.getAttribute('data-tab'),true);});});
[].forEach.call(document.querySelectorAll('[data-go]'),function(b){b.addEventListener('click',function(){setTab(b.getAttribute('data-go'),true);});});

/* News list + filters */
function render(){
  var cats=['Zote'];posts.forEach(function(p){if(cats.indexOf(p.category)<0)cats.push(p.category);});
  filters.innerHTML=cats.map(function(c){return '<button type="button" class="hb-chip'+(c===cat?' on':'')+'" data-c="'+esc(c)+'">'+esc(c)+'</button>';}).join('');
  var l=posts.filter(function(p){return cat==='Zote'||p.category===cat;});
  list.innerHTML=l.length?l.map(function(p,i){return card(p,i,i===0);}).join(''):empty;
}
filters.addEventListener('click',function(e){var b=e.target.closest('.hb-chip');if(!b)return;cat=b.getAttribute('data-c');render();});

/* Ticker */
function ticker(){
  var tk=$('mtTicker');if(!tk)return;
  if(!posts.length){tk.style.display='none';return;}
  var one=posts.map(function(p){return '<a href="#s-'+esc(p.id)+'"><em>'+esc(p.category)+'</em>'+esc(p.title)+'</a>';}).join('<span class="sep">&infin;</span>')+'<span class="sep">&infin;</span>';
  var t=$('mtTrack');t.innerHTML=one+one;t.style.setProperty('--d',Math.max(24,posts.length*11)+'s');
}

/* Story popup */
function openStory(p){
  var d=fmt(p.date),url=location.origin+location.pathname+'#s-'+p.id;
  var body=(p.body&&p.body.length?p.body:[p.summary]).map(function(t){return '<p>'+esc(t)+'</p>';}).join('');
  var vid=p.link&&p.link.url?'<a class="vid" href="'+esc(p.link.url)+'" target="_blank" rel="noopener">'+esc(p.link.label||'Tazama video')+'</a>':'';
  panel.innerHTML='<button class="hb-x" type="button" aria-label="Funga" id="hbX">&#10005;</button><div class="hb-media">'+media(p)+'</div>'+
    '<div class="hb-art"><div class="hb-meta"><span>'+esc(p.category)+'</span><i>&bull;</i><i>'+d.full+'</i></div><h2>'+esc(p.title)+'</h2>'+body+
    '<div class="hb-share"><a class="wa" target="_blank" rel="noopener" href="https://wa.me/?text='+encodeURIComponent(p.title+' - '+url)+'">Tuma WhatsApp</a>'+
    '<button type="button" id="hbCopy">Nakili Kiungo</button>'+vid+'</div></div>';
  modal.classList.add('open');document.body.style.overflow='hidden';modal.scrollTop=0;
  $('hbX').onclick=closeStory;
  $('hbCopy').onclick=function(){var b=this;try{navigator.clipboard.writeText(url).then(function(){b.textContent='Imenakiliwa \u2713';});}catch(e){window.prompt('Nakili kiungo:',url);}};
}
function closeStory(){modal.classList.remove('open');document.body.style.overflow='';if(/^#s-/.test(location.hash))history.replaceState(null,'',hashFor(tab));}
modal.addEventListener('click',function(e){if(e.target===modal)closeStory();});

/* Photo lightbox (per album) */
var lb=$('mtLb'),lbImg=$('mtLbImg'),lbT=$('mtLbT'),lbD=$('mtLbD'),lbN=$('mtLbN'),grp=[],gi=0,sx=0;
function showPhoto(){
  var b=grp[gi],im=b.querySelector('img');
  lbImg.src=im.currentSrc||im.src;lbImg.alt=im.alt;lbT.textContent=b.getAttribute('data-t')||'';lbD.textContent=b.getAttribute('data-d')||'';
  lbN.textContent=(gi+1)+' / '+grp.length;lb.classList.add('open');document.body.style.overflow='hidden';
  lb.querySelector('.pv').style.display=lb.querySelector('.nx').style.display=grp.length>1?'':'none';
}
function step(n){gi=(gi+n+grp.length)%grp.length;showPhoto();}
function closePhoto(){lb.classList.remove('open');document.body.style.overflow='';}
document.addEventListener('click',function(e){
  var b=e.target.closest('.mt-photo');
  if(b){grp=[].slice.call(document.querySelectorAll('.mt-photo[data-album="'+b.getAttribute('data-album')+'"]'));gi=grp.indexOf(b);showPhoto();return;}
  if(e.target===lb)closePhoto();
});
lb.querySelector('.x').onclick=closePhoto;lb.querySelector('.pv').onclick=function(){step(-1);};lb.querySelector('.nx').onclick=function(){step(1);};
lb.addEventListener('touchstart',function(e){sx=e.touches[0].clientX;},{passive:true});
lb.addEventListener('touchend',function(e){var dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>50)step(dx<0?1:-1);});
document.addEventListener('keydown',function(e){
  if(lb.classList.contains('open')){if(e.key==='Escape')closePhoto();if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1);return;}
  if(e.key==='Escape'&&modal.classList.contains('open'))closeStory();
});

/* Routing: #habari  #picha  #s-<story id> */
function route(){
  var h=decodeURIComponent(location.hash.slice(1));
  if(h.indexOf('s-')===0){
    var id=h.slice(2),p=null;for(var i=0;i<posts.length;i++)if(posts[i].id===id)p=posts[i];
    if(p)openStory(p);return;
  }
  modal.classList.remove('open');if(!lb.classList.contains('open'))document.body.style.overflow='';
  if(h==='habari'||h==='picha'){if(h!==tab)setTab(h,false);}else if(h===''&&tab!=='zote'){setTab('zote',false);}
}
window.addEventListener('hashchange',route);
window.addEventListener('resize',function(){offsets();moveThumb();});

offsets();
$('cPicha').textContent=document.querySelectorAll('.mt-photo').length;
var h0=location.hash.slice(1);
setTab(h0==='habari'||h0==='picha'?h0:'zote',false);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(moveThumb);
load(function(a){
  posts=a||[];
  $('cHabari').textContent=posts.length;
  if(!posts.length){list.innerHTML=empty;filters.style.display='none';ticker();moveThumb();return;}
  render();ticker();moveThumb();route();
});
})();
