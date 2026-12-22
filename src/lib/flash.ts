// One duration for the highlight. The animation in app.css reads it from the
// element, so the timer and the fade cannot drift apart.
const FLASH_DURATION = 2600;
const timers = new WeakMap<Element, number>();

// The elements of the current navigation highlight. A new navigation clears
// the previous one, so stale highlights cannot pile up behind the reader.
let current: Element[] = [];

// The shared text wrapper. Links and targets put it around the words to
// highlight, so the flash hugs the text instead of the whole line.
const TEXT = ".flash-text";

function text(element: Element): Element {
  return element.querySelector(TEXT) ?? element;
}

function stop(element: Element) {
  const pending = timers.get(element);
  if (pending !== undefined) window.clearTimeout(pending);
  timers.delete(element);
  element.classList.remove("flash");
}

function flash(element: Element) {
  stop(element);
  (element as HTMLElement).style.setProperty("--flash-duration", `${FLASH_DURATION}ms`);
  void (element as HTMLElement).offsetWidth;
  element.classList.add("flash");
  timers.set(
    element,
    window.setTimeout(() => {
      timers.delete(element);
      element.classList.remove("flash");
    }, FLASH_DURATION),
  );
}

function mark(element: Element) {
  flash(element);
  current.push(element);
}

function clear() {
  for (const element of current) stop(element);
  current = [];
}

// Follow an in-page link without the browser's jump: center the target, flash the
// link at once, then flash the target when the scroll arrives. A later call
// supersedes a pending arrival, and onArrive reports the settled target.
let latest = 0;

export function reveal(event: MouseEvent, link: HTMLAnchorElement, onArrive?: () => void) {
  if (!link.hash.startsWith("#")) return;
  const target = document.getElementById(decodeURIComponent(link.hash.slice(1)));
  if (!target) return;
  event.preventDefault();
  const token = ++latest;
  history.pushState(null, "", link.hash);
  clear();
  mark(text(link));
  const destination = text(target);
  const arrive = () => {
    if (token !== latest) return;
    mark(destination);
    onArrive?.();
  };
  // Put the middle of the target at the middle of the viewport, clamped to the
  // page, keeping context above and below for easier reading.
  const rect = target.getBoundingClientRect();
  const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 0);
  const top = Math.min(
    Math.max(rect.top + window.scrollY - (window.innerHeight - rect.height) / 2, 0),
    max,
  );
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || Math.abs(window.scrollY - top) < 2) {
    window.scrollTo({ top, behavior: "instant" });
    arrive();
    return;
  }
  window.scrollTo({ top, behavior: "smooth" });
  // Flash once the scroll reaches the top: scrollend and scroll events check the
  // position, and a deadline covers a scroll that never reports.
  const deadline = performance.now() + 5000;
  let timer = 0;
  let done = false;
  const arm = (ms: number) => {
    window.clearTimeout(timer);
    timer = window.setTimeout(check, ms);
  };
  const finish = () => {
    if (done) return;
    done = true;
    window.removeEventListener("scrollend", check);
    window.removeEventListener("scroll", onScroll);
    window.clearTimeout(timer);
    arrive();
  };
  const check = () => {
    if (Math.abs(window.scrollY - top) < 2 || performance.now() >= deadline) finish();
    else arm(100);
  };
  const onScroll = () => arm(160);
  window.addEventListener("scrollend", check);
  window.addEventListener("scroll", onScroll, { passive: true });
  arm(1500);
}
