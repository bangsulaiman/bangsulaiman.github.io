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
 box.innerHTML='<button type="button" class="tts-btn">🔊 Dengarkan Artikel</button> <button type="button" class="tts-stop" style="display:none">⏹ Berhenti</button>';
 var h1=art.querySelector('h1'); if(h1)h1.after(box);
 var btn=box.querySelector('.tts-btn'),stop=box.querySelector('.tts-stop');
 btn.onclick=function(){
  speechSynthesis.cancel();
  var teks=[].slice.call(art.querySelectorAll('h1,h2,p')).map(function(e){return e.textContent.trim();}).filter(Boolean).join('. ');
  var potong=teks.match(/[^.!?]+[.!?]+|[^.!?]+$/g)||[teks];
  var v=speechSynthesis.getVoices().filter(function(x){return x.lang&&x.lang.indexOf('id')===0;})[0];
  btn.textContent='🔊 Sedang Membaca…';stop.style.display='';
  potong.forEach(function(kalimat,i){
   var u=new SpeechSynthesisUtterance(kalimat.trim());u.lang='id-ID';u.rate=0.95;
   if(v)u.voice=v;
   if(i===potong.length-1)u.onend=u.onerror=function(){btn.textContent='🔊 Dengarkan Artikel';stop.style.display='none';};
   speechSynthesis.speak(u);
  });
  var jaga=setInterval(function(){if(speechSynthesis.speaking&&!speechSynthesis.paused){speechSynthesis.pause();speechSynthesis.resume();}else if(!speechSynthesis.speaking){clearInterval(jaga);}},10000);
 };
 stop.onclick=function(){speechSynthesis.cancel();btn.textContent='🔊 Dengarkan Artikel';stop.style.display='none';};
})();
