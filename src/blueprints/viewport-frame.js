export function panView(pan, event) {
  return {
    ...pan.view,
    x: pan.view.x - (event.clientX - pan.clientX) / pan.scaleX,
    y: pan.view.y - (event.clientY - pan.clientY) / pan.scaleY,
  };
}

// Resolve browser APIs only on input, so server rendering never needs a window.
export function latestFrame(clock = globalThis) {
  let id = null;
  let pending = null;
  function flush() {
    const run = pending;
    id = pending = null;
    run?.();
  }
  return {
    push(run) {
      pending = run;
      if (id === null) id = clock.requestAnimationFrame(flush);
    },
    cancel() {
      if (id !== null) clock.cancelAnimationFrame(id);
      id = pending = null;
    },
  };
}
