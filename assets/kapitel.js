(() => {
  const root = document.documentElement;
  const chapters = [...document.querySelectorAll("[data-chapter]")];
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0;
  const bound = value => Math.max(0, Math.min(1, value));
  const ease = value => { const t=bound(value); return t*t*(3-2*t); };

  function paint() {
    frame = 0;
    if (preference.matches) return;
    const h = root.clientHeight;
    for (const chapter of chapters) {
      const bounds = chapter.getBoundingClientRect();
      if (bounds.top > 1.1*h || bounds.bottom < -.1*h) continue;
      // Begin as the chapter first occupies the viewport. Keep the finished
      // composition on screen for the remainder of its short sticky interval.
      const progress = bound((.72*h-bounds.top)/(.72*h));
      const seal = ease(progress/.91);
      const opened = ease((progress-.16)/.80);
      const model = ease((progress-.15)/.72);
      const print = ease((progress-.30)/.66);
      const tilt = chapter.dataset.side === "reverse" ? -4 : 4;
      const s = chapter.style;
      s.setProperty("--open", opened.toFixed(4));
      s.setProperty("--seal-x", (-50-64*seal).toFixed(2)+"%");
      s.setProperty("--seal-y", (-50+59*seal).toFixed(2)+"%");
      s.setProperty("--seal-scale", (1-.70*seal).toFixed(4));
      s.setProperty("--seal-fold", (-55*Math.sin(Math.PI*seal)).toFixed(2)+"deg");
      s.setProperty("--seal-tilt", (-12*seal).toFixed(2)+"deg");
      s.setProperty("--print-alpha", print.toFixed(4));
      s.setProperty("--print-y", (32*(1-print)).toFixed(2)+"%");
      s.setProperty("--print-x", (-17*(1-print)).toFixed(2)+"%");
      s.setProperty("--print-flip", (-25*(1-print)).toFixed(2)+"deg");
      s.setProperty("--print-tilt", (-8+(tilt+8)*print).toFixed(2)+"deg");
      s.setProperty("--print-scale", (.75+.25*print).toFixed(4));
      s.setProperty("--model-alpha", model.toFixed(4));
      s.setProperty("--rise", (18*(1-model)).toFixed(2)+"%");
      s.setProperty("--model-scale", (.76+.24*model).toFixed(4));
    }
  }
  function queue() { if (!frame) frame=requestAnimationFrame(paint); }
  function configure() {
    root.classList.toggle("chapter-motion", !preference.matches);
    paint();
  }
  configure();
  preference.addEventListener("change", configure);
  window.addEventListener("scroll", queue, {passive:true});
  window.addEventListener("resize", queue, {passive:true});
  window.addEventListener("pageshow", queue);
})();
