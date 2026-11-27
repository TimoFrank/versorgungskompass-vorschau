(() => {
  const group = document.querySelector(".head-modules");
  const modules = [...group.querySelectorAll("a[data-workspace]")];
  const intro = document.querySelector(".atlas-intro");
  const headline = document.querySelector(".headline");
  const discover = document.getElementById("discover");
  const portrait = matchMedia("(max-width:900px) and (max-aspect-ratio:6/5), (max-width:479px)");
  let selected = null;
  let touchSelection = null;
  let pointer = "";
  let leaveTimer = 0;

  const clamp = (value, minimum, maximum) => Math.max(minimum, Math.min(value, maximum));

  function position(link) {
    const anchor = link.getBoundingClientRect();
    const sheet = link.querySelector(".head-sheet");
    const bridge = link.querySelector(".head-bridge");
    const edge = Math.max(12, Math.min(20, innerWidth * .035));
    const gap = 10;
    const start = group.getBoundingClientRect().bottom + gap;
    const copy = intro.getBoundingClientRect();
    const title = headline.getBoundingClientRect();
    const heroBottom = Math.min(innerHeight, discover.getBoundingClientRect().top || innerHeight);
    const preferred = portrait.matches ? Math.min(430, innerWidth * .91) : 380;
    const image = sheet.querySelector(".head-preview");
    const ratio = image.width && image.height ? image.getAttribute("height") / image.getAttribute("width") : 496 / 820;
    const chromeHeight = sheet.querySelector(".head-action").offsetHeight + 22;
    let top = start;
    let width = Math.min(preferred, innerWidth - 2 * edge);
    let left = clamp(anchor.left - 4, edge, innerWidth - edge - width);
    const imageHeight = width * ratio + chromeHeight;

    if (portrait.matches) {
      top = Math.max(start, copy.bottom + gap);
      width = Math.min(width, Math.max(100, (heroBottom - top - gap - chromeHeight) / ratio));
      left = clamp(anchor.left + anchor.width / 2 - width / 2, edge, innerWidth - edge - width);
    } else if (start + imageHeight > title.top - gap && left < Math.max(title.right, copy.right) + gap) {
      // Short landscape screens have space for the preview beside the text.
      const textEdge = Math.max(title.right, copy.right) + gap;
      width = Math.min(width, Math.max(100, innerWidth - textEdge - edge));
      left = clamp(anchor.left - 4, textEdge, innerWidth - edge - width);
    }
    width = Math.min(width, Math.max(100, (innerHeight - top - edge - chromeHeight) / ratio));
    left = clamp(left, edge, innerWidth - edge - width);
    sheet.style.setProperty("--sheet-width", Math.floor(width) + "px");
    sheet.style.setProperty("--sheet-left", left - anchor.left + "px");
    sheet.style.setProperty("--sheet-top", top - anchor.top + "px");

    // Only the strip below the row connects the selected name to its image.
    // Adjacent module names keep their own pointer targets.
    const bridgeStart = Math.min(anchor.left, left);
    const bridgeRight = Math.max(anchor.right, left + width);
    const bridgeHeight = Math.max(0, top - anchor.bottom + 1);
    bridge.style.left = bridgeStart - anchor.left + "px";
    bridge.style.top = anchor.height - 1 + "px";
    bridge.style.width = bridgeRight - bridgeStart + "px";
    bridge.style.height = bridgeHeight + 1 + "px";
    bridge.style.clipPath = `polygon(${anchor.left-bridgeStart}px 0,${anchor.right-bridgeStart}px 0,${left+width-bridgeStart}px 100%,${left-bridgeStart}px 100%)`;
  }
  function close() {
    clearTimeout(leaveTimer);
    if (selected) {
      selected.removeAttribute("data-active");
      selected.querySelector(".head-sheet").setAttribute("aria-hidden", "true");
    }
    selected = null;
    touchSelection = null;
    delete group.dataset.activeWorkspace;
  }
  function show(link) {
    clearTimeout(leaveTimer);
    if (link === selected) return;
    close();
    selected = link;
    position(link);
    link.setAttribute("data-active", "");
    link.querySelector(".head-sheet").removeAttribute("aria-hidden");
    group.dataset.activeWorkspace = link.dataset.workspace;
  }
  for (const link of modules) {
    link.addEventListener("pointerenter", event => {
      if (event.pointerType === "mouse" || (event.pointerType === "pen" && !event.buttons)) show(link);
    });
    link.addEventListener("pointerleave", event => {
      if (event.pointerType !== "touch" && !link.matches(":focus-visible")) {
        clearTimeout(leaveTimer);
        leaveTimer = setTimeout(close, 210);
      }
    });
    link.addEventListener("focus", () => { if (link.matches(":focus-visible")) show(link); });
    link.addEventListener("blur", () => { if (selected === link) close(); });
    link.addEventListener("click", event => {
      if (event.defaultPrevented || event.detail === 0 || event.metaKey || event.altKey || event.shiftKey || event.ctrlKey) return;
      if (pointer === "touch" && touchSelection !== link) {
        event.preventDefault();
        show(link);
        touchSelection = link;
      }
    });
  }
  document.addEventListener("pointerdown", event => {
    pointer = event.pointerType;
    if (!event.target.closest(".head-link")) close();
  }, true);
  group.addEventListener("keydown", event => {
    const index = modules.indexOf(event.target);
    if (index < 0 || !["ArrowLeft","ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    const direction = event.key === "ArrowRight" ? 1 : -1;
    modules[(index + direction + modules.length) % modules.length].focus();
  });
  document.addEventListener("keydown", event => {
    if (selected && event.key === "Escape") { close(); event.preventDefault(); }
  });
  function refit() { if (selected) position(selected); }
  new ResizeObserver(refit).observe(group);
  document.fonts.ready.then(refit);
  window.addEventListener("resize", refit);
  window.addEventListener("scroll", () => { if (selected && group.getBoundingClientRect().bottom < 0) close(); }, {passive:true});
  window.addEventListener("pageshow", event => { if (event.persisted) close(); });
})();
