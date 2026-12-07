import confetti from 'canvas-confetti';

export function celebrate(colors: string[]) {
  if (document.documentElement.dataset.motion === 'reduced') return;
  confetti({ particleCount: 110, spread: 80, origin: { y: 0.65 }, colors });
  setTimeout(() => confetti({ particleCount: 60, angle: 60, spread: 60, origin: { x: 0 }, colors }), 200);
  setTimeout(() => confetti({ particleCount: 60, angle: 120, spread: 60, origin: { x: 1 }, colors }), 350);
}
