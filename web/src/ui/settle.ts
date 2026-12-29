/**
 * Brings what stands on the page up to date without making it anew, so that readings that tick take nobody's press, keyboard or place in
 * a list. A part with `data-k` is known by it and may move, come and go; the rest is told by its order. What a button does belongs to its
 * `data-k`, since the button stays when its words change. A part with `data-still` is let be until its `data-k` is another.
 */
const key = (n: Node) => (n instanceof HTMLElement ? n.dataset.k : undefined), alike = (a: Node, b: Node) => a.nodeName === b.nodeName && key(a) === key(b);
/** the state of what the visitor opened, ticked or typed is his own */
const HIS = new Set(['open', 'checked', 'value']);
export function settle(was: Element, to: Element) {
  const left = [...was.childNodes], held = document.activeElement; let at = was.firstChild;
  for (const n of [...to.childNodes]) {
    const k = key(n), i = left.findIndex((o) => (k === undefined ? key(o) === undefined && alike(o, n) : alike(o, n))), o = i < 0 ? null : left.splice(i, 1)[0];
    if (!o) { was.insertBefore(n, at); continue; }
    if (o === at) at = at!.nextSibling; else was.insertBefore(o, at);
    if (o instanceof Element && n instanceof Element) { if (!(o instanceof HTMLElement && 'still' in o.dataset)) { dress(o, n); settle(o, n); } } else if (o.nodeValue !== n.nodeValue) o.nodeValue = n.nodeValue;
  }
  for (const o of left) o.remove();
  if (held instanceof HTMLElement && held !== document.activeElement && was.contains(held)) held.focus({ preventScroll: true });   // it was moved, and lost the keyboard by it
}
function dress(o: Element, n: Element) {
  for (const { name } of [...o.attributes]) if (!n.hasAttribute(name) && !HIS.has(name)) o.removeAttribute(name);
  for (const { name, value } of [...n.attributes]) if (!HIS.has(name) && o.getAttribute(name) !== value) o.setAttribute(name, value);
}
