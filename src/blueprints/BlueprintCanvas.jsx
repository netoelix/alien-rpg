import { forwardRef, useLayoutEffect, useMemo, useState } from 'react';
import { latestFrame, panView } from './viewport-frame.js';

// Keep live panning local so the sidebar and SVG children stay untouched until release.
export const BlueprintCanvas = forwardRef(function BlueprintCanvas(
  {
    gesture,
    view,
    widthMeters,
    heightMeters,
    onPanEnd,
    onPointerMove,
    onPointerUp,
    onPointerDown,
    onPointerLeave,
    onPointerCancel,
    onBlur,
    ...props
  },
  ref,
) {
  const pan = gesture?.kind === 'pan' ? gesture : null;
  const [offset, setOffset] = useState(null);
  const frame = useMemo(() => latestFrame(), []);
  useLayoutEffect(() => frame.cancel, [frame, gesture?.kind, view, widthMeters, heightMeters]);
  function schedule(event) {
    frame.push(() => {
      if (pan) setOffset({ pan, view: panView(pan, event) });
      else onPointerMove(event);
    });
  }
  const current = pan && offset?.pan === pan ? offset.view : view;
  return (
    <svg
      {...props}
      ref={ref}
      viewBox={`${current.x} ${current.y} ${widthMeters / current.zoom} ${heightMeters / current.zoom}`}
      onPointerMove={schedule}
      onPointerDown={(event) => {
        frame.cancel();
        onPointerDown(event);
      }}
      onPointerUp={(event) => {
        frame.cancel();
        if (pan) onPanEnd(panView(pan, event));
        onPointerUp(event);
      }}
      onPointerLeave={(event) => {
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) frame.cancel();
        onPointerLeave(event);
      }}
      onPointerCancel={(event) => {
        frame.cancel();
        onPointerCancel(event);
      }}
      onBlur={(event) => {
        frame.cancel();
        onBlur(event);
      }}
    />
  );
});
