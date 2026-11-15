// Measure the original layout box, not the animated/transformed cutout.
export function visibleEnough(box, viewport, fraction = .25) {
  if (box.width <= 0 || box.height <= 0) return false;
  const width = Math.max(0, Math.min(box.left + box.width, viewport.width) - Math.max(box.left, 0));
  const height = Math.max(0, Math.min(box.top + box.height, viewport.height) - Math.max(box.top, 0));
  const reference = Math.min(box.width, viewport.width) * Math.min(box.height, viewport.height);
  return width * height >= reference * fraction;
}

export function motionAction(state, eligible) {
  if (state === 'waiting' && eligible) return 'start';
  if (state === 'running' && !eligible) return 'pause';
  if (state === 'paused' && eligible) return 'resume';
  return 'none';
}
