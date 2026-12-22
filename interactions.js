/* Small, optional V3 motion enhancement. No listeners on navigation or form inputs. */
(function (w) {
  "use strict";
  let last = null, toast = null, observe = null, frame = null, endFrame = null;
  const reduced = () => typeof w.matchMedia === 'function' && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const inFrame = typeof w.requestAnimationFrame === 'function' ? (fn) => w.requestAnimationFrame(fn) : null;
  function bumpToast(element) {
    if (!element || element.hidden || !element.textContent.trim() || reduced()) return;
    element.classList.remove('field-toast-arrival');
    if (frame !== null) w.cancelAnimationFrame?.(frame);
    if (endFrame !== null) w.cancelAnimationFrame?.(endFrame);
    if (!inFrame) return;
    frame = inFrame(() => {
      frame = null;
      endFrame = inFrame(() => {
        endFrame = null;
        if (toast === element && !element.hidden && !reduced()) element.classList.add('field-toast-arrival');
      });
    });
  }
  function afterRender(root) {
    if (!root?.querySelector) return;
    const route = (w.location?.hash || "#/").split("?")[0].replace(/^#\/?$/, "#/");
    if (last !== null && last !== route && !reduced()) {
      const head = root.querySelector('main .workbench-main > .section-head, main > .section-head');
      if (head) head.classList.add('field-route-arrival');
    }
    last = route;
    const current = root.querySelector('.feedback-toast');
    if (current === toast) return;
    observe?.disconnect();
    observe = null;
    toast = current;
    if (current && typeof w.MutationObserver === 'function') {
      observe = new w.MutationObserver(() => bumpToast(current));
      observe.observe(current, {childList:true, characterData:true, attributes:true, attributeFilter:['hidden']});
    }
  }
  w.FieldMotion = Object.freeze({afterRender});
})(window);
