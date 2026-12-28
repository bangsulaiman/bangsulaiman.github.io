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
  function card(e){
    var title=e.title&&e.title.$t||'Artikel PKLSUSU';
    var summary=text(e.summary&&e.summary.$t||e.content&&e.content.$t).slice(0,155);
    var date=e.published&&e.published.$t?new Date(e.published.$t).toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}):'';
    var cat=e.category&&e.category[0]&&e.category[0].term||'Pangkalan Susu';
    var img=thumb(e),url=link(e);
    return '<article class="card">'+(img?'<a class="thumb" href="'+esc(url)+'"><img loading="lazy" src="'+esc(img)+'" alt="'+esc(title)+'"></a>':'')+
    '<div class="card-body"><div class="meta"><span class="tag">'+esc(cat)+'</span><span>'+esc(date)+'</span></div>'+
    '<h3><a href="'+esc(url)+'">'+esc(title)+'</a></h3><p>'+esc(summary)+(summary.length>=155?'…':'')+'</p>'+
    '<a class="readmore" href="'+esc(url)+'">Baca selengkapnya →</a></div></article>';
  }

  var PAGE=12,startIndex=1,loading=false,loadedMore=false;
  var box=document.getElementById('latest-posts');
  var moreBtn=document.getElementById('load-more');
  var status=document.getElementById('feed-status');

  window.pklsusuFeed=function(data){
    loading=false;
    if(!box)return;
    var entries=(data&&data.feed&&data.feed.entry)||[];
    if(moreBtn){moreBtn.disabled=false;moreBtn.textContent='Muat Artikel Lainnya';}
    if(!entries.length){if(moreBtn)moreBtn.style.display='none';return;}
    var html=entries.map(card).join('');
    if(startIndex===1){box.innerHTML=html;}else{box.insertAdjacentHTML('beforeend',html);}
    if(status)status.textContent='Artikel baru dari blog PKLSUSU tampil otomatis di sini. Terakhir diperbarui '+new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'})+' WIB.';
    if(entries.length<PAGE&&moreBtn)moreBtn.style.display='none';
  };

  function loadPosts(start){
    if(loading)return;loading=true;startIndex=start;
    if(moreBtn&&start>1){moreBtn.disabled=true;moreBtn.textContent='Memuat…';}
    var s=document.createElement('script');
    s.src='https://pkl-susu.blogspot.com/feeds/posts/default?alt=json-in-script&orderby=published&max-results='+PAGE+'&start-index='+start+'&callback=pklsusuFeed&_='+Date.now();
    s.async=true;
    s.onerror=function(){loading=false;if(moreBtn){moreBtn.disabled=false;moreBtn.textContent='Muat Artikel Lainnya';}};
    document.body.appendChild(s);
  }

  if(box){
    loadPosts(1);
    // Artikel yang baru terbit di blog ikut tampil tanpa mengubah website:
    // halaman yang sedang dibuka memeriksa artikel terbaru tiap 5 menit.
    setInterval(function(){if(!loadedMore&&!document.hidden)loadPosts(1);},5*60*1000);
  }
  if(moreBtn){
    moreBtn.addEventListener('click',function(){
      loadedMore=true;
      loadPosts(box.querySelectorAll('.card').length+1);
    });
  }
})();

(function(){
  // Video terbaru channel PKLSUSU tampil otomatis dari feed resmi YouTube.
  var box=document.getElementById('latest-videos');
  if(!box||!window.fetch)return;
  function esc(s){return String(s||'').replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function vidId(item){
    var m=String(item.link||'').match(/[?&]v=([\w-]{6,})/);
    if(m)return m[1];
    m=String(item.guid||'').match(/video:([\w-]{6,})/);
    return m?m[1]:'';
  }
  function render(items){
    var html='',count=0;
    for(var i=0;i<items.length&&count<3;i++){
      var id=vidId(items[i]);if(!id)continue;
      var title=items[i].title||'Video PKLSUSU';
      html+='<a class="video-card" href="https://www.youtube.com/watch?v='+esc(id)+'">'+
        '<img loading="lazy" src="https://i.ytimg.com/vi/'+esc(id)+'/hqdefault.jpg" alt="'+esc(title)+'">'+
        '<span class="vc-body"><span class="vc-tag">Video Terbaru</span><h4>'+esc(title)+'</h4></span></a>';
      count++;
    }
    if(count)box.innerHTML=html;
  }
  function load(){
    var rss='https://www.youtube.com/feeds/videos.xml?channel_id=UCxriZr40y5eoY8G6YzlTROA';
    fetch('https://api.rss2json.com/v1/api.json?rss_url='+encodeURIComponent(rss)+'&_='+Date.now())
      .then(function(r){return r.json();})
      .then(function(d){if(d&&d.items&&d.items.length)render(d.items);})
      .catch(function(){/* kartu cadangan tetap tampil */});
  }
  load();
  setInterval(function(){if(!document.hidden)load();},5*60*1000);
})();
