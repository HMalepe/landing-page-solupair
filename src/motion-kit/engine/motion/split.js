/* ============================================================
   SPLIT — line / word / char splitting that survives reflow.

   Why not el.textContent.split(' ')?
   Because a naive split cannot know where the browser BROKE
   the line, so masked line-rise animations fall apart the
   moment the container resizes or a webfont swaps in.

   This walks the text with a Range and reads getClientRects(),
   which is exactly where the browser actually wrapped. A
   ResizeObserver re-splits on width change only (not height,
   which would loop forever).

   Inline markup (<strong>, <a>, <span class="gradient">) is
   preserved by cloning nodes into the new line wrappers.
   ============================================================ */

const WRAP = (cls) => {
  const outer = document.createElement('span');
  outer.className = cls;
  const inner = document.createElement('span');
  inner.className = cls + '-inner';
  outer.appendChild(inner);
  return { outer, inner };
};

/** Returns an array of {node, start, end} text chunks per visual line. */
function measureLines(el){
  const range = document.createRange();
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
    acceptNode: n => n.nodeValue.trim().length ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT
  });
  const lines = [];
  let lastTop = null, current = null;

  let node;
  while ((node = walker.nextNode())){
    const text = node.nodeValue;
    let wordStart = 0;
    for (let i = 0; i <= text.length; i++){
      const atEnd = i === text.length;
      if (!atEnd && text[i] !== ' ') continue;
      if (i === wordStart){ wordStart = i + 1; continue; }

      range.setStart(node, wordStart);
      range.setEnd(node, i);
      const rect = range.getClientRects()[0];
      if (rect){
        // 2px tolerance absorbs sub-pixel baseline wobble
        if (lastTop === null || Math.abs(rect.top - lastTop) > 2){
          lastTop = rect.top;
          current = [];
          lines.push(current);
        }
        current.push({ node, start:wordStart, end:i });
      }
      wordStart = i + 1;
    }
  }
  range.detach && range.detach();
  return lines;
}

/** Split into masked lines. Returns { lines:[inner els], revert() }. */
export function splitLines(el){
  if (el.__spSplit) el.__spSplit.revert();

  const original = el.cloneNode(true);
  const groups = measureLines(el);
  if (!groups.length) return { lines:[], revert(){} };

  const frag = document.createDocumentFragment();
  const inners = [];

  groups.forEach(group => {
    const { outer, inner } = WRAP('sp-line');
    group.forEach((chunk, i) => {
      const slice = chunk.node.nodeValue.slice(chunk.start, chunk.end);
      // Rebuild the inline ancestry so <strong>/<a>/gradient spans survive
      let frag2 = document.createTextNode(slice + (i < group.length - 1 ? ' ' : ''));
      let p = chunk.node.parentNode;
      while (p && p !== el){
        const clone = p.cloneNode(false);
        clone.appendChild(frag2);
        frag2 = clone;
        p = p.parentNode;
      }
      inner.appendChild(frag2);
    });
    inners.push(inner);
    frag.appendChild(outer);
  });

  el.innerHTML = '';
  el.appendChild(frag);
  el.classList.add('sp-split');

  const api = {
    lines: inners,
    revert(){
      el.innerHTML = original.innerHTML;
      el.classList.remove('sp-split');
      delete el.__spSplit;
    }
  };
  el.__spSplit = api;
  return api;
}

/** Split into masked words (no line measuring needed). */
export function splitWords(el){
  if (el.__spSplit) el.__spSplit.revert();
  const original = el.cloneNode(true);
  const words = el.textContent.trim().split(/\s+/);
  el.innerHTML = '';
  const inners = words.map(w => {
    const { outer, inner } = WRAP('sp-word');
    inner.textContent = w;
    el.appendChild(outer);
    return inner;
  });
  el.classList.add('sp-split');
  const api = {
    lines: inners, words: inners,
    revert(){ el.innerHTML = original.innerHTML; el.classList.remove('sp-split'); delete el.__spSplit; }
  };
  el.__spSplit = api;
  return api;
}

/** Re-split on WIDTH change only. Height changes are our own doing. */
export function autoResplit(el, fn, onResplit){
  let w = el.offsetWidth;
  const ro = new ResizeObserver(() => {
    if (el.offsetWidth === w) return;
    w = el.offsetWidth;
    clearTimeout(el.__spT);
    el.__spT = setTimeout(() => { const api = fn(el); onResplit && onResplit(api); }, 140);
  });
  ro.observe(el);
  return () => ro.disconnect();
}
