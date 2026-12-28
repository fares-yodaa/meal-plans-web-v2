const STEPS = [1, 2, 2.5, 5, 10];

export function weekLabel(week) {
  return new Date(week + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

// Round numbers for the axis, from 0 to just above the highest value.
export function axisTicks(highest) {
  const rough = Math.max(highest, 1) / 4;
  const size = 10 ** Math.floor(Math.log10(rough));
  const step = STEPS.find((value) => value * size >= rough) * size;
  const ticks = [0];
  while (ticks[ticks.length - 1] < highest) {
    ticks.push(ticks[ticks.length - 1] + step);
  }
  return ticks;
}
