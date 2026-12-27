
/* Campaign attribution (UTM + referrer), kept for this browser tab in sessionStorage so it survives
   moving between strongkin.com pages. Stored only in the visitor's own browser until they join the waitlist. */
(()=>{
  const KEY='sk_attrib';
  const FIELDS=['utm_source','utm_medium','utm_campaign','utm_content'];
  const clean=(v,n)=>{if(typeof v!=='string')return null;v=v.trim().replace(/[\u0000-\u001f\u007f]/g,'');return v?v.slice(0,n):null};
  function load(){try{return JSON.parse(sessionStorage.getItem(KEY)||'{}')||{}}catch(e){return {}} }
  function save(a){try{sessionStorage.setItem(KEY,JSON.stringify(a))}catch(e){}}
  const a=load();
  try{
    const q=new URLSearchParams(location.search);
    if(FIELDS.some(f=>q.get(f))){FIELDS.forEach(f=>{const v=clean(q.get(f),200);if(v)a[f]=v;else delete a[f]})}
    const fb=clean(q.get('fbclid'),500); if(fb&&a.fbclid!==fb){a.fbclid=fb;a.fbclid_ts=Date.now()}
  }catch(e){}
  if(!('referrer' in a)){
    let ref=null;
    try{if(document.referrer){const u=new URL(document.referrer);if(!/(^|\.)strongkin\.(com|net)$/i.test(u.hostname))ref=clean(u.origin+u.pathname,500)}}catch(e){}
    a.referrer=ref; // null = direct / own site; recorded once per tab
  }
  save(a);
  window.skAttribution=()=>load();
})();
(()=>{if(!('IntersectionObserver'in window))return document.querySelectorAll('.reveal').forEach(e=>e.classList.add('in'));const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');o.unobserve(e.target)}}),{threshold:.12});document.querySelectorAll('.reveal').forEach(e=>o.observe(e))})();
(()=>{const GAP=12;function capTarget(app,clip){const cap=app&&app.querySelector(".cap");const capTop=cap?cap.offsetTop:(app?app.clientHeight-86:766);const clipTop=clip===app?0:clip.offsetTop;return capTop-clipTop-GAP;}function measure(){document.querySelectorAll(".pg-clip").forEach(clip=>{const inner=clip.querySelector(".pg");const app=clip.closest(".app");if(!inner||!app)return;const pad=parseFloat(getComputedStyle(inner).paddingBottom)||0;const contentEnd=inner.scrollHeight-pad;const target=capTarget(app,clip);const sk=Math.max(0,Math.round(contentEnd-target));inner.style.setProperty("--sk","-"+sk+"px");});document.querySelectorAll(".phones .h-page,.phones .fb-scroll,.phones .fs-scroll,.phones .oa-scroll").forEach(inner=>{const app=inner.closest(".app");if(!app)return;let contentEnd=0;inner.querySelectorAll("*").forEach(el=>{if(el.closest(".h-sbspace"))return;if(el.offsetHeight===0)return;const pb=el.classList.contains("fb-after")?(parseFloat(getComputedStyle(el).paddingBottom)||0):0;let y=0,n=el;while(n&&n!==inner){y+=n.offsetTop;n=n.offsetParent}if(n!==inner)return;contentEnd=Math.max(contentEnd,y+el.offsetHeight-pb);});const target=inner.classList.contains("oa-scroll")?app.clientHeight-GAP:capTarget(app,app);const sk=Math.max(0,Math.round(contentEnd-target));inner.style.setProperty("--sk","-"+sk+"px");});}function init(){measure();window.addEventListener("load",measure);window.addEventListener("resize",measure);document.querySelectorAll(".pg-clip img,.phones .h-page img,.phones .fb-scroll img,.phones .fs-scroll img,.phones .oa-scroll img").forEach(img=>img.addEventListener("load",measure));}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",init):init();})();
(()=>{
  const ENDPOINT='https://kfldepdiedsbhuvicsjv.supabase.co'+"/rest/v1/waitlist_signups";
  const ANON='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtmbGRlcGRpZWRzYmh1dmljc2p2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc1OTU1ODksImV4cCI6MjA5MzE3MTU4OX0.96vENPUlUpr-VynZx9hBO-qA91qDgMOrPAlqXAI1f74';
  const EMAIL=/^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}$/;
  const opened=Date.now();

  // Prepared for the waitlist-signup Edge Function (docs/supabase). OFF until that function is
  // deployed and Adrian approves turning it on. While false, nothing extra is sent anywhere.
  const ATTRIBUTION_FN='https://kfldepdiedsbhuvicsjv.supabase.co/functions/v1/waitlist-signup'; // e.g. 'https://kfldepdiedsbhuvicsjv.supabase.co/functions/v1/waitlist-signup'
  function newEventId(){
    try{if(window.crypto&&typeof crypto.randomUUID==='function')return crypto.randomUUID()}catch(e){}
    try{const b=new Uint8Array(16);crypto.getRandomValues(b);b[6]=(b[6]&15)|64;b[8]=(b[8]&63)|128;const h=[...b].map(x=>x.toString(16).padStart(2,'0')).join('');return h.slice(0,8)+'-'+h.slice(8,12)+'-'+h.slice(12,16)+'-'+h.slice(16,20)+'-'+h.slice(20)}catch(e){}
    return 'sk-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12);
  }
  function cookie(n){const m=document.cookie.match(new RegExp('(?:^|;\\s*)'+n+'=([^;]*)'));return m?decodeURIComponent(m[1]):null}
  // Fire-and-forget: never blocks or changes the signup result.
  function reportAttribution(email,source,eventId,isNew){
    if(!ATTRIBUTION_FN)return;
    try{
      const a=(typeof window.skAttribution==='function')?window.skAttribution():{};
      const consent=typeof window.skMetaConsentGranted==='function'&&window.skMetaConsentGranted()===true;
      const body={email,source,event_id:eventId,is_new:!!isNew,
        utm_source:a.utm_source||null,utm_medium:a.utm_medium||null,utm_campaign:a.utm_campaign||null,utm_content:a.utm_content||null,
        referrer:a.referrer||null,meta_consent:consent};
      if(consent){
        body.event_source_url=location.href.slice(0,1000);
        const fbp=cookie('_fbp'); if(fbp)body.fbp=fbp;
        let fbc=cookie('_fbc');
        if(!fbc&&a.fbclid)fbc='fb.1.'+(a.fbclid_ts||Date.now())+'.'+a.fbclid;
        if(fbc)body.fbc=fbc;
      }
      const p=fetch(ATTRIBUTION_FN,{method:'POST',keepalive:true,headers:{'Content-Type':'application/json','apikey':ANON,'Authorization':'Bearer '+ANON},body:JSON.stringify(body)});
      if(p&&p.catch)p.catch(()=>{});
    }catch(e){}
  }
  function setStatus(form,msg,ok){
    const status=form.querySelector(".waitlist-status");
    if(!status)return;
    status.textContent=msg;
    form.classList.toggle("is-ok",!!ok);
  }
  document.querySelectorAll("form.waitlist").forEach(form=>{
    form.addEventListener("submit",async ev=>{
      ev.preventDefault();
      const email=(form.email.value||"").trim();
      const honeypot=(form.company&&form.company.value||"").trim();
      const btn=form.querySelector('button[type="submit"]');
      if(!EMAIL.test(email)){
        setStatus(form,"Please enter a valid email address.",false);
        form.email.focus();
        return;
      }
      // Honeypot or instant submit: pretend success, do not write.
      if(honeypot || Date.now()-opened<1500){
        setStatus(form,"You’re on the list. We’ll write when your family can join.",true);
        return;
      }
      if(btn)btn.disabled=true;
      setStatus(form,"Saving…",false);
      try{
        const res=await fetch(ENDPOINT,{
          method:"POST",
          headers:{
            "Content-Type":"application/json",
            "apikey":ANON,
            "Authorization":"Bearer "+ANON,
            "Prefer":"return=minimal"
          },
          body:JSON.stringify({email:email.toLowerCase(),source:form.dataset.source||"homepage"})
        });
        if(res.ok || res.status===409){
          setStatus(form,"You’re on the list. We’ll write when your family can join.",true);
          // Meta Lead: only a confirmed NEW signup (2xx). 409 = email already on the list, not a new lead.
          const eventId=newEventId();
          // Meta Lead: only a confirmed NEW signup (2xx). 409 = email already on the list, not a new lead.
          if(res.ok && typeof window.skMetaLead==="function"){try{window.skMetaLead(eventId)}catch(e){}}
          reportAttribution(email.toLowerCase(),form.dataset.source||"homepage",eventId,res.ok);
          showShare(form);
        }else{
          setStatus(form,"Something went wrong. You can also email support@strongkin.com.",false);
          if(btn)btn.disabled=false;
        }
      }catch(err){
        setStatus(form,"Something went wrong. You can also email support@strongkin.com.",false);
        if(btn)btn.disabled=false;
      }
    });
  });
})();

/* Post-signup "Share with your family": revealed only after a confirmed signup (2xx or 409 already-on-list). */
const SHARE_URL="https://strongkin.com";
const SHARE_DATA={title:"StrongKin",text:"I just joined the StrongKin waitlist — a private place for our whole family to share voices and stories.",url:SHARE_URL};
function legacyCopy(text){
  const ta=document.createElement("textarea");
  ta.value=text;ta.setAttribute("readonly","");ta.setAttribute("aria-hidden","true");
  ta.style.cssText="position:fixed;top:0;left:-9999px;opacity:0";
  document.body.appendChild(ta);
  const prev=document.activeElement;
  ta.select();ta.setSelectionRange(0,text.length);
  let ok=false;try{ok=document.execCommand("copy")}catch(e){}
  ta.remove();
  if(prev&&prev.focus)try{prev.focus({preventScroll:true})}catch(e){}
  return ok;
}
async function copyShareLink(){
  if(navigator.clipboard&&typeof navigator.clipboard.writeText==="function"){
    try{await navigator.clipboard.writeText(SHARE_URL);return true}catch(e){}
  }
  return legacyCopy(SHARE_URL);
}
function showShare(form){
  let box=form.querySelector(".waitlist-share");
  if(!box){
    box=document.createElement("div");
    box.className="waitlist-share";
    box.innerHTML='<button type="button" class="btn btn-lit waitlist-share-btn"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 15V4m0 0L8 8m4-4 4 4"/><path d="M6 11H5.5A1.5 1.5 0 0 0 4 12.5v6A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5v-6a1.5 1.5 0 0 0-1.5-1.5H18"/></svg><span class="waitlist-share-label">Share with your family</span></button><p class="waitlist-share-live" aria-live="polite"></p>';
    const status=form.querySelector(".waitlist-status");
    if(status)status.insertAdjacentElement("afterend",box);else form.appendChild(box);
    const btn=box.querySelector(".waitlist-share-btn");
    const label=box.querySelector(".waitlist-share-label");
    const live=box.querySelector(".waitlist-share-live");
    let timer=0;
    const feedback=(msg)=>{
      clearTimeout(timer);
      label.textContent=msg;
      live.textContent="";
      setTimeout(()=>{live.textContent=msg},30);
      timer=setTimeout(()=>{label.textContent="Share with your family";live.textContent=""},2500);
    };
    const copyFallback=async()=>{const ok=await copyShareLink();feedback(ok?"Link copied":"Copy this link: "+SHARE_URL)};
    btn.addEventListener("click",async()=>{
      if(typeof navigator.share==="function"){
        try{await navigator.share(SHARE_DATA);return}
        catch(err){if(err&&err.name==="AbortError")return}
      }
      await copyFallback();
    });
  }
  box.hidden=false;
}

/* Sticky "Join the waitlist" bar on phones: shows after the hero form scrolls away, hides while any signup form is visible. */
(()=>{const bar=document.getElementById('m-sticky');if(!bar)return;const hero=document.querySelector('form[data-source="homepage-hero"]');const forms=[...document.querySelectorAll('form.waitlist')];
function upd(){const hb=hero.getBoundingClientRect().bottom;const anyVisible=forms.some(f=>{const r=f.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight});const show=hb<64&&!anyVisible;bar.classList.toggle('on',show);bar.setAttribute('aria-hidden',String(!show));bar.querySelector('a').tabIndex=show?0:-1}
addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);upd();
/* Tap: go to the nearest signup form below the visitor (never yank back to the top); if none is below, use the last form. */
bar.querySelector('a').addEventListener('click',e=>{e.preventDefault();const y=scrollY+innerHeight*0.35;let target=forms.find(f=>f.getBoundingClientRect().top+scrollY>y);if(!target)target=forms[forms.length-1];const inp=target.querySelector('input[type=email]')||target;const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;inp.scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'});setTimeout(()=>inp.focus({preventScroll:true}),reduce?0:450)});
})();

/* Mobile swipe carousel dots for "Inside the app" */
(()=>{
  const scroller=document.querySelector('.dark .phones');
  const dots=[...document.querySelectorAll('.phones-dots button')];
  if(!scroller||!dots.length)return;
  const figs=[...scroller.querySelectorAll(':scope > figure')];
  let raf=0;
  function sync(){
    raf=0;
    const mid=scroller.scrollLeft+scroller.clientWidth/2;
    let best=0,bestDist=Infinity;
    figs.forEach((f,i)=>{
      const c=f.offsetLeft+f.offsetWidth/2;
      const d=Math.abs(c-mid);
      if(d<bestDist){bestDist=d;best=i}
    });
    dots.forEach((b,i)=>{
      const on=i===best;
      b.classList.toggle('is-on',on);
      b.setAttribute('aria-selected',String(on));
    });
  }
  scroller.addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(sync)},{passive:true});
  dots.forEach((b,i)=>{
    b.addEventListener('click',()=>{
      const f=figs[i];
      if(!f)return;
      const left=f.offsetLeft-(scroller.clientWidth-f.offsetWidth)/2;
      scroller.scrollTo({left,behavior:'smooth'});
    });
  });
})();

/* Anonymous homepage scroll milestones (homepage_scroll_events). Same privacy pattern as the
   voice sample counts: sends only the milestone, phone/computer and the referring site's domain.
   No cookie, id, IP or page URL is stored. Each milestone is sent at most once per page load,
   when its section comes into view. Fire-and-forget: never changes the page. Homepage only. */
(()=>{
  if(!document.querySelector('main#main > section.hero'))return;   // homepage only (site.js loads on every page)
  const host=location.hostname;
  if(location.protocol==='file:'||host==='localhost'||host==='127.0.0.1'||host==='[::1]'||host==='::1'||host==='')return;   // local previews never count
  const ua=navigator.userAgent||'';
  if(navigator.webdriver===true||navigator.doNotTrack==='1'||window.doNotTrack==='1'||navigator.globalPrivacyControl===true||
     /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|pingdom|uptime|monitor/i.test(ua))return;
  if(!('IntersectionObserver' in window))return;
  const URL_='https://kfldepdiedsbhuvicsjv.supabase.co/rest/v1/homepage_scroll_events';
  const KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtmbGRlcGRpZWRzYmh1dmljc2p2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc1OTU1ODksImV4cCI6MjA5MzE3MTU4OX0.96vENPUlUpr-VynZx9hBO-qA91qDgMOrPAlqXAI1f74';
  const phone=/Mobi|iPhone|iPod/i.test(ua)||(window.matchMedia&&matchMedia('(pointer: coarse)').matches&&Math.min(screen.width,screen.height)<600);
  const device=phone?'phone':'computer';
  function refHost(){
    try{
      if(!document.referrer)return null;
      const h=new URL(document.referrer).hostname.toLowerCase();
      if(!/^[a-z0-9.-]{1,100}$/.test(h)||/(^|\.)strongkin\.(com|net)$/.test(h))return null;   // own site counts as direct
      return h;
    }catch(e){return null}
  }
  const ref=refHost();
  const sent={};
  function track(milestone){
    if(sent[milestone])return;
    sent[milestone]=1;
    try{
      const p=fetch(URL_,{
        method:'POST',keepalive:true,
        headers:{'Content-Type':'application/json',apikey:KEY,Authorization:'Bearer '+KEY,Prefer:'return=minimal'},
        body:JSON.stringify({milestone:milestone,device:device,referrer_host:ref})
      });
      if(p&&p.catch)p.catch(()=>{});
    }catch(e){}
  }
  track('page_view');
  // Top to bottom. A section counts once any part of it is on screen, or once it has been scrolled past
  // (so a fast flick or a jump link that skips over a short section still counts it as reached).
  const spots=[
    ['hero','section.hero'],
    ['family_circle','#family-circle'],
    ['founder','#founder'],
    ['features','#features'],
    ['how','#how'],
    ['inside_app','section.dark'],
    ['faq','#faq'],
    ['signup_cta','section.cta']
  ];
  const order=spots.map(s=>s[0]);
  const io=new IntersectionObserver(entries=>{
    entries.forEach(en=>{
      const m=names.get(en.target);
      const passed=en.boundingClientRect.bottom<=0;
      if(!en.isIntersecting&&!passed)return;
      io.unobserve(en.target);
      const i=order.indexOf(m);
      for(let k=0;k<=i;k++)track(order[k]);   // reaching a section means everything above it was passed
    });
  },{threshold:0});
  const names=new WeakMap();
  spots.forEach(([m,sel])=>{
    const el=document.querySelector(sel);
    if(!el)return;
    names.set(el,m);
    io.observe(el);
  });
})();

/* Cookie preference bar for the Meta Pixel (homepage only).
   mode 'us'     : US visitors, pixel on by default -> "Got it" / "Opt out".
   mode 'optin'  : non-US or unknown time zone, strict opt-in -> "Accept" / "Decline".
   mode 'signal' : Global Privacy Control / Do Not Track is on -> pixel stays off; shown only
                   when the visitor opens Cookie settings, and says the signal is honored. */
(()=>{
  const C=window.skMetaConsent; if(!C)return;
  const bar=document.getElementById('cookie-consent');
  const link=document.getElementById('cookie-settings');
  if(!bar||!link)return;
  const txt=bar.querySelector('.cc-txt');
  const btns=bar.querySelector('.cc-btns');
  const sticky=document.getElementById('m-sticky');
  const PRIVACY=' <a href="privacy.html">Privacy</a>';
  const COPY={
    us:{text:'We use Meta cookies to measure ads \u2014 never your email or family content.',
        buttons:[['accept','Got it'],['decline','Opt out']]},
    optin:{text:'May we use optional cookies from Meta to measure our Facebook and Instagram ads? Your family\u2019s content is never shared.',
        buttons:[['accept','Accept'],['decline','Decline']]},
    signal:{text:'Your browser is sending a privacy signal (Global Privacy Control or Do Not Track), so the Meta Pixel stays off.',
        buttons:[['close','Close']]}
  };
  function render(){
    const mode=C.mode(), c=COPY[mode]||COPY.optin;
    let note='';
    if(mode==='us'){
      const s=C.saved();
      note=s==='denied'?' The Meta Pixel is currently off.':(s==='granted'?'':'');
    }else if(mode==='optin'){
      const s=C.saved();
      note=s==='granted'?' Optional Meta cookies are currently on.':(s==='denied'?' Optional Meta cookies are currently off.':'');
    }
    txt.innerHTML='';
    txt.appendChild(document.createTextNode(c.text+note));
    txt.insertAdjacentHTML('beforeend',PRIVACY);
    btns.innerHTML='';
    c.buttons.forEach(([cc,label])=>{
      const b=document.createElement('button');
      b.type='button'; b.className='cc-btn'; b.dataset.cc=cc; b.textContent=label;
      btns.appendChild(b);
    });
    bar.dataset.mode=mode;
  }
  link.hidden=false;
  function place(){
    // Phones: sit just above the sticky "Join the waitlist" bar whenever it is showing.
    let off=0;
    if(sticky && getComputedStyle(sticky).display!=='none' && sticky.classList.contains('on')){
      off=Math.round(sticky.getBoundingClientRect().height)+12;
    }
    bar.style.setProperty('--cc-off', off+'px');
  }
  function open(focus){
    render();
    bar.hidden=false; place();
    requestAnimationFrame(()=>{place(); bar.classList.add('show')});
    if(focus){const b=bar.querySelector('.cc-btn'); if(b)b.focus({preventScroll:true})}
  }
  function close(){
    bar.classList.remove('show');
    const done=()=>{bar.hidden=true};
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)done(); else setTimeout(done,220);
  }
  bar.addEventListener('click',e=>{
    const b=e.target.closest('[data-cc]'); if(!b)return;
    const a=b.dataset.cc;
    if(a==='accept')C.accept(); else if(a==='decline')C.decline();
    close();
    if(link && bar.contains(document.activeElement))link.focus({preventScroll:true});
  });
  link.addEventListener('click',()=>{ if(bar.hidden)open(true); else close(); });
  addEventListener('scroll',()=>{if(!bar.hidden)place()},{passive:true});
  addEventListener('resize',()=>{if(!bar.hidden)place()});
  if(sticky && 'MutationObserver' in window)new MutationObserver(()=>{if(!bar.hidden)place()}).observe(sticky,{attributes:true,attributeFilter:['class']});
  if(C.shouldAsk()){
    /* Phones: keep the first screen clear (Mom's voice story + signup). Show the slim bar after a small scroll or tap. */
    const phone=matchMedia('(max-width:860px)');
    if(!phone.matches || scrollY>40){open(false)}
    else{
      let waiting=true;
      const reveal=()=>{if(!waiting)return;waiting=false;removeEventListener('scroll',onScroll);removeEventListener('pointerdown',reveal);removeEventListener('keydown',reveal);if(bar.hidden && C.shouldAsk())open(false)};
      const onScroll=()=>{if(scrollY>40)reveal()};
      addEventListener('scroll',onScroll,{passive:true});
      addEventListener('pointerdown',reveal,{passive:true});
      addEventListener('keydown',reveal);
    }
  }
})();
