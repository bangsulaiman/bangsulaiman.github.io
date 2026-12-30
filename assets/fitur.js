(function(){
var d=document;
// Mode gelap
try{if(localStorage.getItem('bs_dark')==='1')d.documentElement.classList.add('dark');}catch(e){}
var nav=d.querySelector('.nav');
if(nav&&!d.querySelector('.dark-btn')){
 var b=d.createElement('button');b.className='dark-btn';b.type='button';b.textContent='🌙 Gelap';
 b.onclick=function(){var on=d.documentElement.classList.toggle('dark');b.textContent=on?'☀️ Terang':'🌙 Gelap';try{localStorage.setItem('bs_dark',on?'1':'0');}catch(e){}};
 nav.appendChild(b);
}
// Kembali ke atas
var top=d.createElement('button');top.className='to-top';top.type='button';top.textContent='↑';top.title='Kembali ke atas';
top.onclick=function(){window.scrollTo({top:0,behavior:'smooth'});};
d.body.appendChild(top);
window.addEventListener('scroll',function(){top.style.display=window.scrollY>500?'block':'none';});
// Artikel: bagikan + daftar isi + terkait
var art=d.querySelector('.page-article');
if(art){
 var url=encodeURIComponent(location.href),title=encodeURIComponent(d.title);
 var share=d.createElement('div');share.className='share-box';
 share.innerHTML='<strong>Bagikan artikel ini:</strong> '+
 '<a target="_blank" rel="noopener" href="https://wa.me/?text='+title+'%20'+url+'">WhatsApp</a>'+
 '<a target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u='+url+'">Facebook</a>'+
 '<a target="_blank" rel="noopener" href="https://t.me/share/url?url='+url+'&text='+title+'">Telegram</a>'+
 '<a target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?url='+url+'&text='+title+'">X</a>';
 var comments=d.querySelector('.comments');
 if(comments)comments.parentNode.insertBefore(share,comments);else art.after(share);
 var hs=art.querySelectorAll('h2');
 if(hs.length>=3){
  var toc=d.createElement('nav');toc.className='toc';toc.innerHTML='<strong>Daftar Isi</strong>';
  var ul=d.createElement('ul');
  hs.forEach(function(h,i){h.id='bagian-'+i;var li=d.createElement('li');var a=d.createElement('a');a.href='#bagian-'+i;a.textContent=h.textContent;li.appendChild(a);ul.appendChild(li);});
  toc.appendChild(ul);
  var firstP=art.querySelector('p');if(firstP)firstP.after(toc);
 }
 // Artikel terkait dari halaman kategori
 var cat=art.querySelector('.chip-cat a, a[href^="kategori-"]');
 if(cat){
  fetch(cat.getAttribute('href')).then(function(r){return r.text();}).then(function(html){
   var doc=new DOMParser().parseFromString(html,'text/html');
   var links=[].slice.call(doc.querySelectorAll('.card h3 a')).filter(function(a){return a.href!==location.href;}).slice(0,4);
   if(!links.length)return;
   var box=d.createElement('section');box.className='related-box';box.innerHTML='<h2>Artikel Terkait</h2>';
   var ul2=d.createElement('ul');
   links.forEach(function(a){var li=d.createElement('li');var x=d.createElement('a');x.href=a.getAttribute('href');x.textContent=a.textContent;li.appendChild(x);ul2.appendChild(li);});
   box.appendChild(ul2);
   if(comments)comments.parentNode.insertBefore(box,comments);
  }).catch(function(){});
 }
}
})();

// Baca artikel dengan suara
(function(){
 var art=document.querySelector('.page-article'); if(!art||!window.speechSynthesis)return;
 var box=document.createElement('div');box.className='tts-box';
 box.innerHTML='<div class="tts-judul">🎧 Dengarkan Suara Teks Artikel Ini</div><div class="tts-kontrol"><button type="button" class="tts-btn">▶ Dengarkan</button><button type="button" class="tts-jeda" disabled>⏸ Jeda</button><button type="button" class="tts-stop" disabled>⏹ Berhenti</button><label class="tts-label">Kecepatan <select class="tts-kecepatan"><option value="0.8">Lambat</option><option value="0.95" selected>Normal</option><option value="1.15">Cepat</option></select></label></div><div class="tts-status">Klik Dengarkan untuk membacakan artikel ini dengan suara.</div>';
 var h1=art.querySelector('h1'); if(h1)h1.after(box);
 var btn=box.querySelector('.tts-btn'),jeda=box.querySelector('.tts-jeda'),stop=box.querySelector('.tts-stop'),status=box.querySelector('.tts-status'),kecepatan=box.querySelector('.tts-kecepatan');
 var potong=[],idx=0,berjalan=false;
 function selesai(){berjalan=false;btn.disabled=false;jeda.disabled=true;stop.disabled=true;jeda.textContent='⏸ Jeda';status.textContent='Klik Dengarkan untuk membacakan artikel ini dengan suara.';}
 function baca(){
  if(idx>=potong.length){selesai();return;}
  var suara=speechSynthesis.getVoices();
  var v=suara.filter(function(x){return x.lang&&x.lang.toLowerCase().indexOf('id')===0;})[0]||suara[0];
  var u=new SpeechSynthesisUtterance(potong[idx]);u.lang=v?v.lang:'id-ID';u.rate=parseFloat(kecepatan.value);u.volume=1;
  if(v)u.voice=v;
  status.textContent='Sedang membacakan artikel… bagian '+(idx+1)+' dari '+potong.length+'.';
  u.onend=function(){if(berjalan){idx++;baca();}};
  u.onerror=function(){if(berjalan){idx++;baca();}};
  speechSynthesis.speak(u);
 }
 btn.onclick=function(){
  speechSynthesis.cancel();speechSynthesis.resume();
  var teks=[].slice.call(art.querySelectorAll('h1,h2,p')).map(function(e){return e.textContent.trim();}).filter(Boolean).join('. ');
  var kalimat=teks.match(/[^.!?]+[.!?]+|[^.!?]+$/g)||[teks];
  potong=[];kalimat.forEach(function(k){k=k.trim();while(k.length>180){var p=k.lastIndexOf(' ',180);if(p<60)p=180;potong.push(k.slice(0,p));k=k.slice(p).trim();}if(k)potong.push(k);});
  idx=0;berjalan=true;btn.disabled=true;jeda.disabled=false;stop.disabled=false;
  if(speechSynthesis.getVoices().length)baca();
  else{speechSynthesis.onvoiceschanged=function(){speechSynthesis.onvoiceschanged=null;baca();};setTimeout(function(){if(berjalan&&!speechSynthesis.speaking)baca();},800);}
 };
 jeda.onclick=function(){
  if(speechSynthesis.paused){speechSynthesis.resume();jeda.textContent='⏸ Jeda';status.textContent='Sedang membacakan artikel… bagian '+(idx+1)+' dari '+potong.length+'.';}
  else{speechSynthesis.pause();jeda.textContent='▶ Lanjut';status.textContent='Pembacaan dijeda.';}
 };
 stop.onclick=function(){berjalan=false;speechSynthesis.cancel();selesai();};
})();
(function(){var s=document.createElement('script');s.src='https://cdn.counter.dev/script.js';s.setAttribute('data-id','ef09d53d-49b3-4cf9-92a8-98878748d939');s.setAttribute('data-utcoffset','7');document.head.appendChild(s);})();
