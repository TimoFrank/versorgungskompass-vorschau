(() => {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const scrollKeys = new Set(["Escape","Tab"," ","ArrowDown","ArrowUp","PageDown","PageUp","Home","End"]);
  let animation = null;
  let frame = 0;
  function cancel() {
    cancelAnimationFrame(frame);
    frame = 0;
    if (animation?.moving) window.dispatchEvent(new CustomEvent("chaptertravel", { detail:false }));
    animation = null;
  }
  function targetY(target) {
    const page = document.scrollingElement;
    return Math.max(0, Math.min(page.scrollHeight-page.clientHeight,
      target.getBoundingClientRect().top + window.scrollY));
  }
  function finish() {
    if (!animation) return;
    const {target, nativeHash} = animation;
    cancel();
    window.scrollTo({top:targetY(target), behavior:"instant"});
    // A file opened in a restricted viewer may not support pushState.
    if (nativeHash) window.location.hash = target.id;
    const heading = target.matches("[data-chapter]") ? target.querySelector("h2") : document.querySelector("h1");
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({preventScroll:true});
    }
  }
  function slide(time) {
    if (!animation) return;
    const {from, duration, target} = animation;
    // Begin on the first paint. A busy renderer should not skip the opening
    // of the slide just because a frame arrived late.
    if (animation.lastFrame !== null) animation.elapsed += Math.min(80, Math.max(0, time-animation.lastFrame));
    animation.lastFrame = time;
    const progress = Math.min(1, animation.elapsed / duration);
    if (progress >= 1 || motion.matches) return finish();
    const eased = (1-Math.cos(Math.PI * Math.max(0,progress))) / 2;
    window.scrollTo({top:from + (targetY(target)-from)*eased, behavior:"instant"});
    frame = requestAnimationFrame(slide);
  }
  document.addEventListener("click", event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest?.("a#discover, a.chapter-next");
    if (!link || !link.hash) return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    event.preventDefault();
    cancel();
    let nativeHash = false;
    if (location.hash !== link.hash) {
      try { history.pushState(null, "", link.hash); }
      catch { nativeHash = true; }
    }
    const distance = Math.abs(targetY(target) - window.scrollY);
    const duration = Math.min(1650, 800 + 205 * distance / Math.max(1, innerHeight));
    animation = {target, nativeHash, from:window.scrollY, duration, elapsed:0, lastFrame:null, moving:false};
    if (motion.matches || distance < 2) return finish();
    animation.moving = true;
    window.dispatchEvent(new CustomEvent("chaptertravel", { detail:true }));
    frame = requestAnimationFrame(slide);
  });
  window.addEventListener("keydown", event => { if (scrollKeys.has(event.key)) cancel(); });
  for (const type of ["wheel","touchstart","pointerdown","popstate","hashchange","pagehide"]) {
    window.addEventListener(type,cancel,{passive:true});
  }
  motion.addEventListener("change", () => { if (motion.matches) finish(); });
})();
