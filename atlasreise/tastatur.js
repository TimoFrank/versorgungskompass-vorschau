// Preserve normal vertical keyboard scrolling when the 3D map has focus.
document.querySelector(".art-stage").addEventListener("keydown", event => {
  if ([" ", "ArrowDown", "ArrowUp", "Home", "End", "PageUp", "PageDown"].includes(event.key)) {
    event.stopImmediatePropagation();
  }
}, {capture:true});
