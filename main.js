(() => {
  document.documentElement.classList.add('js');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const tabs = [...document.querySelectorAll('[data-os]')];
  const panels = [...document.querySelectorAll('[data-platform]')];
  const copyButtons = [...document.querySelectorAll('[data-copy]')];
  const copyStatus = document.querySelector('#copy-status');
  const selectOs = os => {
    tabs.forEach(t => { const active=t.dataset.os===os; t.setAttribute('aria-selected',String(active));t.tabIndex=active?0:-1; });
    panels.forEach(p => {p.hidden=p.dataset.platform!==os;});
    copyStatus.textContent='';
  };
  document.querySelector('.os-tabs').hidden=false;
  panels.forEach(p => {p.setAttribute('role','tabpanel');p.setAttribute('aria-labelledby',`tab-${p.dataset.platform}`);p.tabIndex=0;});
  tabs.forEach((tab,i) => {
    tab.addEventListener('click',()=>selectOs(tab.dataset.os));
    tab.addEventListener('keydown',event=>{
      let next;
      if(event.key==='ArrowRight')next=(i+1)%tabs.length;
      if(event.key==='ArrowLeft')next=(i+tabs.length-1)%tabs.length;
      if(event.key==='Home')next=0;
      if(event.key==='End')next=tabs.length-1;
      if(next!==undefined){event.preventDefault();tabs[next].focus();selectOs(tabs[next].dataset.os);}
    });
  });
  const ua=navigator.userAgent;
  selectOs(/Windows/.test(ua)?'win':/Macintosh/.test(ua)?'mac':'linux');
  copyButtons.forEach(copy => {
    copy.hidden=false;
    copy.addEventListener('click',async()=>{
      const code=document.querySelector(`#panel-${copy.dataset.copy} code`);
      try{await navigator.clipboard.writeText(code.textContent.trim());copyStatus.textContent='Comando copiado. Pégalo en la terminal de tu computadora.';}
      catch{const range=document.createRange();range.selectNodeContents(code);const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);copyStatus.textContent='Texto seleccionado. Cópialo con Ctrl+C o ⌘C.';}
    });
  });
  const choices=[...document.querySelectorAll('[data-demo]')];
  document.querySelector('.demo-options').hidden=false;
  const selectDemo = name => {
    choices.forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.demo===name));b.setAttribute('aria-controls',`demo-${b.dataset.demo}`);});
    document.querySelectorAll('[data-demo-panel]').forEach(panel=>{panel.hidden=panel.dataset.demoPanel!==name;if(panel.hidden)panel.querySelectorAll('video').forEach(v=>v.pause());});
  };
  choices.forEach(b=>b.addEventListener('click',()=>selectDemo(b.dataset.demo)));
  selectDemo('github');
  const videos=[...document.querySelectorAll('video')];
  // Playback is always deliberate. One clip at a time; pause when it leaves view.
  videos.forEach(v=>{
    v.controls=false;
    const play=document.createElement('button');play.type='button';play.className='play-recording';
    play.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 4 12 8-12 8Z"/></svg>Ver grabación';
    play.setAttribute('aria-label',`Reproducir: ${v.getAttribute('aria-label')}`);
    v.after(play);
    play.addEventListener('click',async()=>{
      play.disabled=true;v.controls=true;
      try{await v.play();play.hidden=true;v.focus();}
      catch{play.hidden=false;play.disabled=false;play.textContent='Reintentar reproducción';}
    });
    v.addEventListener('error',()=>{play.disabled=false;play.hidden=false;play.textContent='Reintentar reproducción';});
    v.addEventListener('play',()=>{play.hidden=true;videos.forEach(other=>{if(other!==v)other.pause();});});
  });
  if('IntersectionObserver' in window){const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(!e.isIntersecting)e.target.pause();}),{threshold:.1});videos.forEach(v=>io.observe(v));}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)videos.forEach(v=>v.pause());});
  // The page's media layers unfold together; no avatar runtime or synthetic gesture.
  const composition=document.querySelector('.hero-composition');
  let frame=0;
  const updateDepth=()=>{
    frame=0;
    const progress=Math.min(1,Math.max(0,window.scrollY/480));
    composition.style.setProperty('--unfold',String(reduced.matches?1:progress));
  };
  const onScroll=()=>{if(!frame)frame=requestAnimationFrame(updateDepth);};
  window.addEventListener('scroll',onScroll,{passive:true});
  reduced.addEventListener('change',updateDepth);
  updateDepth();
})();
