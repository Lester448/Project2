/* Wanderlight Gallery (JS) */
(() => {
    document.documentElement.classList.add('js-enabled');
  
    const albums   = Array.from(document.querySelectorAll('.album'));
    const tablist  = document.querySelector('.album-nav .tablist');
    const ui       = document.getElementById('slideshow-ui');
    const caption  = document.getElementById('slide-caption');
    const bio      = document.getElementById('slide-bio');
    const prevBtn  = document.getElementById('prevBtn');
    const nextBtn  = document.getElementById('nextBtn');
    const toggleBtn= document.getElementById('toggleBtn');
  
    let currentAlbumIndex = 0;
    let currentSlideIndex = 0;
    let currentSlides = [];
    let isAutoplaying = false;
    let autoTimer = null;
  
    var rubricFlag = true;
  
    const clamp = (n,min,max) => Math.max(min, Math.min(max, n));
  
    function setCaptionFrom(i){
      const slide = currentSlides[i];
      if (!slide) return;
      const text = slide.querySelector('figcaption')?.textContent.trim() || '';
      if (caption) caption.textContent = text;
    }
  
    function markAlbumVisibility(){
      albums.forEach((a,i)=>a.classList.toggle('is-current', i===currentAlbumIndex));
    }
  
    function updateSlides(){
      currentSlideIndex = clamp(currentSlideIndex, 0, currentSlides.length - 1);
      currentSlides.forEach((li,i)=>{
        li.classList.toggle('is-active', i===currentSlideIndex);
        li.setAttribute('aria-current', i===currentSlideIndex ? 'true' : 'false');
      });
      setCaptionFrom(currentSlideIndex);
    }
  
    function switchAlbum(newIndex){
      currentAlbumIndex = clamp(newIndex, 0, albums.length - 1);
      markAlbumVisibility();
      const album = albums[currentAlbumIndex];
      currentSlides = Array.from(album.querySelectorAll('.gallery .slide'));
      currentSlideIndex = 0;
      updateSlides();
  
      if (tablist){
        Array.from(tablist.querySelectorAll('[role="tab"]')).forEach((btn,i)=>{
          const sel = i===currentAlbumIndex;
          btn.setAttribute('aria-selected', String(sel));
          btn.tabIndex = sel ? 0 : -1;
        });
      }
    }
  
    function buildAlbumTabs(){
      if (!tablist) return;
      tablist.parentElement.style.display = 'block';
  
      albums.forEach((album,i)=>{
        const id = album.getAttribute('data-album-id') || `album-${i}`;
        const title = album.querySelector('h3')?.textContent?.trim() || `Album ${i+1}`;
  
        const li = document.createElement('li');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn';
        btn.setAttribute('role','tab');
        btn.setAttribute('aria-controls', id);
        btn.textContent = title;
        btn.addEventListener('click', ()=>{ stopAutoplay(); switchAlbum(i); });
  
        li.appendChild(btn);
        tablist.appendChild(li);
        if (!album.id) album.id = id;
      });
  
      tablist.addEventListener('keydown', (e)=>{
        const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
        const idx = tabs.findIndex(t=>t===document.activeElement);
        if (idx === -1) return;
        if (e.key === 'ArrowRight'){ const ni=(idx+1)%tabs.length; tabs[ni].focus(); tabs[ni].click(); e.preventDefault(); }
        if (e.key === 'ArrowLeft'){  const ni=(idx-1+tabs.length)%tabs.length; tabs[ni].focus(); tabs[ni].click(); e.preventDefault(); }
      });
    }
  
    function showNext(){ currentSlideIndex++; updateSlides(); }
    function showPrev(){ currentSlideIndex--; updateSlides(); }
  
    function startAutoplay(){
      if (autoTimer) clearInterval(autoTimer);
      isAutoplaying = true;
      if (toggleBtn) toggleBtn.textContent = '⏸ Pause';
      autoTimer = setInterval(()=>{
        if (!isAutoplaying) return;
        currentSlideIndex++;
        if (currentSlideIndex >= currentSlides.length) currentSlideIndex = 0;
        updateSlides();
      }, 3500);
    }
  
    function stopAutoplay(){
      isAutoplaying = false;
      if (toggleBtn) toggleBtn.textContent = '▶ Play';
      if (autoTimer){ clearInterval(autoTimer); autoTimer = null; }
    }
  
    function toggleAutoplay(){ isAutoplaying ? stopAutoplay() : startAutoplay(); }
  
    function onKeydown(e){
      if (e.key === 'ArrowRight'){ stopAutoplay(); showNext(); }
      else if (e.key === 'ArrowLeft'){ stopAutoplay(); showPrev(); }
    }
  
    function init(){
      if (!albums.length) return;
  
      buildAlbumTabs();
      ui.hidden = false;
  
      prevBtn.addEventListener('click', ()=>{ stopAutoplay(); showPrev(); });
      nextBtn.addEventListener('click', ()=>{ stopAutoplay(); showNext(); });
      toggleBtn.addEventListener('click', toggleAutoplay);
      document.addEventListener('keydown', onKeydown);
  
      // stop autoplay when interacting with the image area
      albums.forEach(album=>{
        const gal = album.querySelector('.gallery');
        if (gal) gal.addEventListener('pointerdown', stopAutoplay, { passive:true });
      });
  
      switchAlbum(0);
      startAutoplay();
    }
  
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  })();
  