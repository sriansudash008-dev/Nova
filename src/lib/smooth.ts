import Lenis from "lenis";

let lenis: Lenis | null = null;

export function initSmoothScroll() {
  lenis = new Lenis({
    duration: 1.3,
    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    touchMultiplier: 1.6,
  });

  function raf(time: number) {
    lenis?.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  return lenis;
}

export function destroySmoothScroll() {
  lenis?.destroy();
  lenis = null;
}

export function scrollToSection(target: string | number) {
  lenis?.scrollTo(target, {
    duration: 1.6,
    easing: (t: number) => 1 - Math.pow(1 - t, 4),
  });
}

export function scrollToTopImmediate() {
  lenis?.scrollTo(0, { immediate: true, force: true });
  window.scrollTo(0, 0);
}

export function stopScroll() {
  lenis?.stop();
}

export function startScroll() {
  lenis?.start();
}
