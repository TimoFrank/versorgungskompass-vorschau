(() => {
  'use strict';
  const stage = document.querySelector('.stage');
  const host = document.querySelector('.art');
  const framing = document.querySelector('.art-frame');
  const name = document.querySelector('.motif-name');
  const buttons = [...document.querySelectorAll('.engraving')];
  const byKey = new Map(buttons.map(button => [button.dataset.key,button]));
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v,lo,hi) => Math.min(hi,Math.max(lo,v));
  let art, virtualFrame;
  const copy=document.querySelector('.copy');
  function measureFrame() {
    const stageWidth=host.clientWidth, height=framing.clientHeight;
    let x=framing.offsetLeft;
    if(x>0) {
      const bounds=document.querySelector(".hero").getBoundingClientRect();
      const range=document.createRange();
      let textRight=0;
      for(const run of copy.querySelectorAll('h1 span,p')) {
        range.selectNodeContents(run);
        for(const box of range.getClientRects()) textRight=Math.max(textRight,box.right-bounds.left);
      }
      const clearUntil=textRight+clamp(stageWidth*.025,25,46);
      // Fit the leftmost metal of the receding case beyond the end of the longest line.
      const leftEdge=left=>{
        const width=stageWidth-left;
        const radius=Math.min(width*.501,height*.663);
        return left+width*.487-radius*1.035;
      };
      if(leftEdge(x)<clearUntil) {
        let lo=x,hi=Math.min(stageWidth-1,clearUntil+stageWidth*.08);
        for(let i=0;i<10;i++) {
          const middle=(lo+hi)/2;
          if(leftEdge(middle)<clearUntil)lo=middle;else hi=middle;
        }
        x=hi;
      }
    }
    virtualFrame={x,y:framing.offsetTop,width:stageWidth-x,height};
  }
  measureFrame();
  try {art=window.makeCompass(host,{frame:()=>virtualFrame});}
  catch {return;}
  const end=art.duration;
  const intro = stage.closest(".intro-page");
  const chapterLink = document.getElementById(location.hash.slice(1));
  const startAtOverview = motion.matches || chapterLink?.matches("[data-chapter]");
  let time = startAtOverview ? end : 0, playing = !startAtOverview;
  let heroVisible = true;
  let scrollFrame = 0;
  let lastTravel = -1;
  let ready=false, frozen=false, frame=0, previous=0;
  let target=null, lit=null, amount=0, hover=null, tapped=null, keyboard=null;
  let lastPointer='mouse', keyInput=false, points={};
  const open=()=>ready && time>=end && !stage.inert;

  function caption() {
    const p=target && points[target];
    if(!p || !open()) {name.hidden=true;return;}
    const button=byKey.get(target);
    name.textContent=button.dataset.label;
    name.hidden=false;
    const space=stage.getBoundingClientRect();
    const w=name.offsetWidth,h=name.offsetHeight;
    const cx=p.x-space.left,cy=p.y-space.top;
    name.style.left=clamp(cx-w/2,6,space.width-w-6)+'px';
    const above=cy - p.radius*.72 - h - 5;
    name.style.top=clamp(above>4?above:cy+p.radius*.75+4,4,space.height-h-4)+'px';
  }
  function place() {
    const bounds=stage.getBoundingClientRect();points={};
    for(const button of buttons) {
      const key=button.dataset.key;
      const point=open()?art.project(key):null;
      if(!point || !Number.isFinite(point.x) || !Number.isFinite(point.y)) {button.hidden=true;continue;}
      const radius=clamp(point.radius||25,22,Math.min(bounds.width,bounds.height)*.108);
      const bounded=point.x>=radius && point.y>=radius && point.x<=bounds.width-radius && point.y<=bounds.height-radius;
      button.hidden=!bounded;
      if(!bounded) continue;
      button.style.left=point.x+'px';button.style.top=point.y+'px';
      button.style.width=button.style.height=radius*2+'px';
      points[key]={x:bounds.left+point.x,y:bounds.top+point.y,radius};
    }
    caption();
  }
  function render() {
    art.render(time,open()?{focus:lit,intensity:amount}:{});
    stage.dataset.interactive=String(open());
    place();
  }
  function syncDeparture(force = false) {
    scrollFrame = 0;
    const bounds = intro.getBoundingClientRect();
    const progress = clamp(-bounds.top / Math.max(1, bounds.height * .84), 0, 1);
    // A deep link can place the first chapter at the top even before asset loading finishes.
    heroVisible = bounds.bottom > 0 && bounds.top < innerHeight;
    if (!heroVisible && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
      previous = 0;
    }
    const travel = motion.matches ? 0 : progress * progress * (3 - 2 * progress);
    if (travel === lastTravel && !force) return;
    lastTravel = travel;
    const leaving = travel > 0;
    stage.toggleAttribute("data-departing", leaving);
    if (leaving) {
      const portrait = matchMedia("(max-width:760px) and (min-height:501px), (max-width:1050px) and (orientation:portrait)").matches;
      // The framing and the needle stay in the original canvas coordinate system:
      // the composited instrument leaves the page as a single object.
      stage.style.setProperty("--departure-x", (travel * bounds.width * (portrait ? .39 : .32)).toFixed(2) + "px");
      stage.style.setProperty("--departure-y", (-travel * bounds.height * (portrait ? .16 : .205)).toFixed(2) + "px");
      stage.style.setProperty("--departure-scale", (1 - .19 * travel).toFixed(4));
      stage.style.setProperty("--departure-roll", (5 * travel).toFixed(2) + "deg");
      stage.style.setProperty("--departure-opacity", (1 - travel ** 2.4).toFixed(4));
    }
    const disableEngravings = !heroVisible || (!motion.matches && progress > .025);
    const changedTargets = stage.inert !== disableEngravings;
    if (changedTargets) {
      stage.inert = disableEngravings;
      clear();
    }
    // Scrolling during the opening shot advances the same camera gently into its
    // overview. Returning to the hero restores that view without replaying the intro.
    const nextTime = Math.max(time, end * progress);
    const changedTime = nextTime !== time;
    time = nextTime;
    if (time >= end) playing = false;
    if (ready && heroVisible && (changedTargets || changedTime)) render();
    if (playing) request();
  }
  function queueDeparture() {
    if (!scrollFrame && !document.hidden) scrollFrame = requestAnimationFrame(() => syncDeparture());
  }
  window.addEventListener("scroll", queueDeparture, { passive:true });
  window.addEventListener("resize", () => syncDeparture(true), { passive:true });
  window.addEventListener("pageshow", () => syncDeparture(true));
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      cancelAnimationFrame(scrollFrame);
      scrollFrame = 0;
    } else {
      syncDeparture(true);
    }
  });
  motion.addEventListener("change", () => syncDeparture(true));

  function request() {
    if(ready && heroVisible && !frozen && !document.hidden && !frame) frame=requestAnimationFrame(advance);
  }
  function advance(stamp) {
    frame=0;
    const step=previous ? Math.max(0,(stamp-previous)/1000) : 0;previous=stamp;
    if(playing) {time=Math.min(end,time+step);if(time===end)playing=false;}
    const goal=target?1:0;
    amount=motion.matches ? goal : amount+(goal-amount)*(1-Math.exp(-Math.min(step,.1)*20));
    if(Math.abs(goal-amount)<.009) amount=goal;
    if(!amount && !target) lit=null;
    render();
    if(playing || amount!==goal) request();
    else previous=0;
  }
  function choose() {
    const next=open() ? keyboard || hover || tapped : null;
    if(next!==target) {
      target=next;
      if(next && next!==lit) {lit=next;amount=motion.matches?1:0;}
      caption();request();
    }
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(tapped===b.dataset.key)));
  }
  function clear() {
    target=lit=hover=tapped=keyboard=null;amount=0;name.hidden=true;
    buttons.forEach(b=>b.setAttribute('aria-pressed','false'));
  }
  function disarmClock() {cancelAnimationFrame(frame);frame=0;previous=0;frozen=false;}
  for(const [index,button] of buttons.entries()) {
    const key=button.dataset.key;
    button.dataset.label=button.getAttribute('aria-label').replace(/ entdecken$/,'');
    button.addEventListener('pointerenter',e=>{
      if(open() && e.pointerType!=='touch') {
        lastPointer=e.pointerType;hover=key;tapped=keyboard=null;choose();
      }
    });
    button.addEventListener('pointerleave',e=>{
      if(e.pointerType!=='touch' && hover===key) {hover=null;choose();}
    });
    button.addEventListener('focus',()=>{
      if(open() && keyInput) {hover=tapped=null;keyboard=key;choose();}
    });
    button.addEventListener('blur',()=>{
      if(keyboard===key) {keyboard=null;choose();}
    });
    button.addEventListener('click',e=>{
      if(!open())return;
      if(e.detail===0) {keyboard=key;tapped=null;}
      else if(lastPointer==='touch' || lastPointer==='pen') {tapped=tapped===key?null:key;hover=keyboard=null;}
      else {hover=key;tapped=null;}
      choose();
    });
    button.addEventListener('keydown',e=>{
      if(e.key!=='ArrowLeft' && e.key!=='ArrowRight')return;
      e.preventDefault();
      buttons[(index+buttons.length+(e.key==='ArrowRight'?1:-1))%buttons.length].focus();
    });
  }
  document.addEventListener('pointerdown',e=>{
    lastPointer=e.pointerType;keyInput=false;
    if(!e.target.closest('.engraving')) {hover=tapped=keyboard=null;choose();}
  },true);
  document.addEventListener('keydown',e=>{
    if(['Tab','ArrowLeft','ArrowRight',' ','Enter'].includes(e.key)) keyInput=true;
    if(e.key==='Escape') {hover=tapped=keyboard=null;choose();}
  },true);
  stage.addEventListener('pointercancel',()=>{hover=tapped=null;choose();});
  stage.addEventListener('pointerleave',e=>{
    if(e.pointerType!=='touch') {hover=null;choose();}
  });
  motion.addEventListener('change',()=>{
    if(motion.matches) {disarmClock();clear();time=end;playing=false;render();}
  });
  document.addEventListener('visibilitychange',()=>{
    cancelAnimationFrame(frame);frame=0;previous=0;
    if(!document.hidden)request();
  });
  const sizeObserver=new ResizeObserver(()=>{
    measureFrame();
    if(ready){art.resize();render();}
  });
  sizeObserver.observe(stage);sizeObserver.observe(copy);
  stage.addEventListener('stageavailability',()=>{clear();if(ready)render();});
  window.compassDemo={
    state:()=>({time,playing,ready,interactive:open(),focus:target,points,x:0,y:0,needleX:0,needleY:0,pose:art.poseInfo?.(),cameraTarget:(()=>{
      const local=art.project('aerzte'), bounds=host.getBoundingClientRect();
      return local ? {x:bounds.left+local.x,y:bounds.top+local.y,radius:local.radius}:null;
    })()}),
    resume:()=>{disarmClock();clear();playing=time<end;render();request();}
  };
  window.previewHero=({time:t=end,focus=null}={})=>{
    cancelAnimationFrame(frame);frame=0;previous=0;frozen=true;clear();
    time=clamp(Number(t)||0,0,end);playing=time<end;
    if(open() && byKey.has(focus)) {target=lit=focus;amount=1;}
    render();
  };
  window.heroReady=Promise.all([art.ready,document.fonts.ready]).then(()=>{
    ready=true;measureFrame();syncDeparture(true);art.resize();stage.classList.add('canvas-live');render();request();
  }).catch(()=>{stage.classList.remove('canvas-live');});
})();
