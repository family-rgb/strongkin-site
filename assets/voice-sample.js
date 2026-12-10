/* Homepage voice sample player. Loaded ONLY when the sample is switched on
   (tools/voice-sample/apply.py enable). No autoplay; the audio file is not requested until the first tap. */
(()=>{
  const root=document.getElementById('voice-sample');
  if(!root)return;
  const btn=root.querySelector('.vs-btn'),audio=root.querySelector('audio'),cap=root.querySelector('.vs-cap');
  const words=[].slice.call(cap.querySelectorAll('.w')),bars=[].slice.call(root.querySelectorAll('.vs-wave i'));
  const prog=root.querySelector('.vs-prog'),timeEl=root.querySelector('.vs-time');
  const starts=words.map(w=>parseFloat(w.dataset.t)||0);
  const label=root.querySelector('.vs-title').textContent;
  const reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fallbackDur=parseFloat(root.dataset.duration)||0;
  let raf=0,cur=-1,lit=-1,loadTimer=0,lastTop=-1;

  const dur=()=>isFinite(audio.duration)&&audio.duration>0?audio.duration:fallbackDur;
  const fmt=s=>{s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
  const setLabel=()=>btn.setAttribute('aria-label',(audio.paused?'Play':'Pause')+' voice sample: '+label);

  function setWord(i){
    if(i===cur)return;
    cur=i;
    for(let k=0;k<words.length;k++)words[k].className='w'+(k<i?' done':k===i?' now':'')+(words[k].dataset.l?' later':'');
    if(i<0)return;
    // keep the current word in view: the window follows the voice, one line at a time
    const lh=parseFloat(getComputedStyle(cap).lineHeight)||22;
    const max=cap.scrollHeight-cap.clientHeight;
    const top=Math.min(Math.max(0,words[i].offsetTop-lh),Math.max(0,max));
    if(top!==lastTop){lastTop=top;cap.scrollTo({top:top,behavior:reduce?'auto':'smooth'})}
    cap.classList.toggle('at-end',top>=max-1);
  }
  function setBars(p){
    const n=Math.floor(p*bars.length);
    if(n!==lit){for(let k=0;k<bars.length;k++)bars[k].classList.toggle('on',k<n);lit=n}
    prog.style.left=(p*100).toFixed(2)+'%';
  }
  function render(){
    const t=audio.currentTime,d=dur();
    let i=cur;
    if(i>=0&&t<starts[i])i=-1;           // seeked backwards
    while(i+1<words.length&&starts[i+1]<=t)i++;
    setWord(i);
    setBars(d?Math.min(1,t/d):0);
    timeEl.textContent=fmt(t);
  }
  function loop(){render();raf=requestAnimationFrame(loop)}
  function stopLoop(){cancelAnimationFrame(raf);raf=0}
  function loading(on){
    clearTimeout(loadTimer);
    if(on)loadTimer=setTimeout(()=>{root.classList.add('is-loading');btn.setAttribute('aria-busy','true')},300);
    else{root.classList.remove('is-loading');btn.removeAttribute('aria-busy')}
  }
  function reset(){
    stopLoop();loading(false);
    if(!audio.paused)audio.pause();
    if(audio.currentTime)audio.currentTime=0;
    root.classList.remove('is-open','is-playing');
    cur=-1;lit=-1;lastTop=-1;
    words.forEach(w=>{w.className='w'+(w.dataset.l?' later':'')});
    bars.forEach(b=>b.classList.remove('on'));
    prog.style.left='0%';cap.scrollTop=0;cap.classList.remove('at-end');
    timeEl.textContent=fmt(dur());setLabel();
  }

  btn.addEventListener('click',()=>{
    if(!audio.paused){audio.pause();return}
    if(!audio.getAttribute('src'))audio.src=root.dataset.src;   // first tap: this is the only audio request
    // TRACKING HOOK (not built): a play event would be recorded here, e.g. on the first tap.
    // It needs a server-side change and its own approval; Cloudflare Web Analytics has no custom events.
    loading(true);
    const p=audio.play();
    if(p&&p.catch)p.catch(reset);
  });
  audio.addEventListener('playing',()=>{loading(false);root.classList.add('is-open','is-playing');setLabel();if(!raf)loop()});
  audio.addEventListener('pause',()=>{if(audio.ended)return;stopLoop();root.classList.remove('is-playing');setLabel();if(root.classList.contains('is-open'))render()});
  audio.addEventListener('waiting',()=>{if(!audio.paused)loading(true)});
  audio.addEventListener('ended',reset);
  audio.addEventListener('error',reset);
  audio.addEventListener('loadedmetadata',()=>{if(!root.classList.contains('is-open'))timeEl.textContent=fmt(dur())});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&!audio.paused)audio.pause()});
  window.addEventListener('pagehide',()=>{if(!audio.paused)audio.pause()});
})();
