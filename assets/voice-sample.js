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


  // Anonymous play counting (voice_sample_events). Sends only: event (play | half | complete),
  // device (phone | computer) and the referring site's domain. No cookie, id, IP or page URL is stored.
  // At most one count per event per page load. Fire-and-forget: never blocks or changes playback.
  const TRACK_URL='https://kfldepdiedsbhuvicsjv.supabase.co/rest/v1/voice_sample_events';
  const TRACK_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtmbGRlcGRpZWRzYmh1dmljc2p2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc1OTU1ODksImV4cCI6MjA5MzE3MTU4OX0.96vENPUlUpr-VynZx9hBO-qA91qDgMOrPAlqXAI1f74';
  const sent={};
  const ua=navigator.userAgent||'';
  const skipTracking=navigator.webdriver===true||navigator.doNotTrack==='1'||navigator.globalPrivacyControl===true||
    /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|pingdom|uptime|monitor/i.test(ua);
  function refHost(){
    try{
      if(!document.referrer)return null;
      const h=new URL(document.referrer).hostname.toLowerCase();
      if(!/^[a-z0-9.-]{1,100}$/.test(h)||/(^|\.)strongkin\.(com|net)$/.test(h))return null;   // own site counts as direct
      return h;
    }catch(e){return null}
  }
  function track(event){
    if(sent[event]||skipTracking)return;
    sent[event]=1;
    try{
      const phone=/Mobi|iPhone|iPod/i.test(ua)||(window.matchMedia&&matchMedia('(pointer: coarse)').matches&&Math.min(screen.width,screen.height)<600);
      const p=fetch(TRACK_URL,{
        method:'POST',keepalive:true,
        headers:{'Content-Type':'application/json',apikey:TRACK_KEY,Authorization:'Bearer '+TRACK_KEY,Prefer:'return=minimal'},
        body:JSON.stringify({event:event,device:phone?'phone':'computer',referrer_host:refHost()})
      });
      if(p&&p.catch)p.catch(()=>{});
    }catch(e){}
  }

  const dur=()=>isFinite(audio.duration)&&audio.duration>0?audio.duration:fallbackDur;
  const fmt=s=>{s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
  const tapTxt=root.querySelector('.vs-tap-txt');
  const setLabel=()=>{btn.setAttribute('aria-label',(audio.paused?'Play':'Pause')+' voice sample: '+label);if(!tapTxt)return;let t='Tap to hear Mom';if(!audio.paused&&!audio.ended)t='Playing…';else if(root.classList.contains('is-open')&&audio.currentTime>0&&!audio.ended)t='Paused · tap to continue';if(tapTxt.textContent!==t)tapTxt.textContent=t};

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
    if(d&&t/d>=.5)track('half');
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

  root.addEventListener('click',e=>{if(e.target.closest('.vs-btn, a, input, button'))return;if(window.getSelection&&String(window.getSelection()).length)return;btn.click()});btn.addEventListener('click',()=>{
    if(!audio.paused){audio.pause();return}
    if(!audio.getAttribute('src'))audio.src=root.dataset.src;   // first tap: this is the only audio request
    loading(true);
    const p=audio.play();
    if(p&&p.catch)p.catch(reset);
  });
  audio.addEventListener('playing',()=>{track('play');loading(false);root.classList.add('is-open','is-playing');setLabel();if(!raf)loop()});
  audio.addEventListener('pause',()=>{if(audio.ended)return;stopLoop();root.classList.remove('is-playing');setLabel();if(root.classList.contains('is-open'))render()});
  audio.addEventListener('waiting',()=>{if(!audio.paused)loading(true)});
  audio.addEventListener('ended',()=>{track('complete');reset()});
  audio.addEventListener('error',reset);
  audio.addEventListener('loadedmetadata',()=>{if(!root.classList.contains('is-open'))timeEl.textContent=fmt(dur())});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&!audio.paused)audio.pause()});
  window.addEventListener('pagehide',()=>{if(!audio.paused)audio.pause()});
})();
