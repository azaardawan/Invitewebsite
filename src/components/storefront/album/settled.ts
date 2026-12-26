/**
 * Runs `run` once the page is in and nothing more has arrived for 2.5 s (on a slow phone the opening's own pictures and fonts
 * may still be coming when the page says it has loaded), at most 12 s after that. Returns how to call it off.
 */
export function whenSettled(run: () => void): () => void {
  let timer = 0;
  let last = 0;
  let watch: PerformanceObserver | null = null;
  const stop = () => {
    clearTimeout(timer);
    clearTimeout(last);
    watch?.disconnect();
    window.removeEventListener('load', start);
  };
  const done = () => {
    stop();
    run();
  };
  const again = () => {
    clearTimeout(timer);
    timer = window.setTimeout(done, 2500);
  };
  const start = () => {
    again();
    last = window.setTimeout(done, 12_000);
    if (!('PerformanceObserver' in window)) return;
    watch = new PerformanceObserver(again);
    watch.observe({ type: 'resource' });
  };
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start);
  return stop;
}
