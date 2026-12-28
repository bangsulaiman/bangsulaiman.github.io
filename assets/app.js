(function(){
  var btn=document.querySelector('.menu-btn'),nav=document.querySelector('.nav');
  if(btn&&nav){btn.addEventListener('click',function(){var open=nav.classList.toggle('open');btn.setAttribute('aria-expanded',open);});}
  var year=document.getElementById('year');if(year)year.textContent=new Date().getFullYear();

  function text(html){var d=document.createElement('div');d.innerHTML=html||'';return (d.textContent||'').replace(/\s+/g,' ').trim();}
  function esc(s){return String(s||'').replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function link(entry){for(var i=0;i<(entry.link||[]).length;i++){if(entry.link[i].rel==='alternate')return entry.link[i].href;}return 'https://pkl-susu.blogspot.com/';}
  function thumb(entry){
    if(entry.media$thumbnail&&entry.media$thumbnail.url)return entry.media$thumbnail.url.replace(/\/s72-c\//,'/w640-h360-c/');
    var m=(entry.content&&entry.content.$t||'').match(/<img[^>]+src=["']([^"']+)["']/i);return m?m[1]:'';
  }
  window.pklsusuFeed=function(data){
    var box=document.getElementById('latest-posts');if(!box)return;
    var entries=(data&&data.feed&&data.feed.entry)||[];if(!entries.length)return;
    box.innerHTML=entries.slice(0,8).map(function(e){
      var title=e.title&&e.title.$t||'Artikel PKLSUSU';
      var summary=text(e.summary&&e.summary.$t||e.content&&e.content.$t).slice(0,155);
      var date=e.published&&e.published.$t?new Date(e.published.$t).toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}):'';
      var cat=e.category&&e.category[0]&&e.category[0].term||'Pangkalan Susu';
      var img=thumb(e),url=link(e);
      return '<article class="card">'+(img?'<a class="thumb" href="'+esc(url)+'"><img loading="lazy" src="'+esc(img)+'" alt="'+esc(title)+'"></a>':'')+
      '<div class="card-body"><div class="meta"><span class="tag">'+esc(cat)+'</span><span>'+esc(date)+'</span></div>'+
      '<h3><a href="'+esc(url)+'">'+esc(title)+'</a></h3><p>'+esc(summary)+(summary.length>=155?'…':'')+'</p>'+
      '<a class="readmore" href="'+esc(url)+'">Baca selengkapnya →</a></div></article>';
    }).join('');
    var status=document.getElementById('feed-status');if(status)status.textContent='Artikel terbaru otomatis terhubung langsung dari blog PKLSUSU.';
  };
  var s=document.createElement('script');
  s.src='https://pkl-susu.blogspot.com/feeds/posts/default?alt=json-in-script&max-results=8&callback=pklsusuFeed';
  s.async=true;document.body.appendChild(s);
})();
