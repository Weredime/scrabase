// Small helpers shared by the hand-rolled SVG charts.

/** "Nice" tick values covering [0, max]. */
export function niceTicks(max: number, count = 4): number[] {
	if (!(max > 0)) return [0, 1];
	const raw = max / count;
	const mag = 10 ** Math.floor(Math.log10(raw));
	// Counts are whole numbers, so never step by less than 1.
	const step = Math.max(1, Math.ceil([1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? 10 * mag));
	const top = Math.ceil(max / step) * step;
	const out: number[] = [];
	for (let v = 0; v <= top + step / 2; v += step) out.push(Math.round(v * 1e6) / 1e6);
	return out;
}

/** Range ticks (min may be > 0) for line charts of running totals. */
export function rangeTicks(min: number, max: number, count = 4): number[] {
	if (max <= min) return niceTicks(max || 1, count);
	const raw = (max - min) / count;
	const mag = 10 ** Math.floor(Math.log10(raw));
	const step = Math.max(1, Math.ceil([1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? 10 * mag));
	const lo = Math.floor(min / step) * step;
	const hi = Math.ceil(max / step) * step;
	const out: number[] = [];
	for (let v = lo; v <= hi + step / 2; v += step) out.push(Math.round(v * 1e6) / 1e6);
	return out;
}

/** A column with a 4px rounded top and a square base, as an SVG path. */
export function columnPath(x: number, y: number, w: number, h: number, r = 4): string {
	if (h <= 0) return '';
	const rr = Math.min(r, w / 2, h);
	return `M${x},${y + h}V${y + rr}Q${x},${y} ${x + rr},${y}H${x + w - rr}Q${x + w},${y} ${x + w},${y + rr}V${y + h}Z`;
}

/** A horizontal bar with a 4px rounded end on the right, square at the left. */
export function barPath(x: number, y: number, w: number, h: number, r = 4): string {
	if (w <= 0) return '';
	const rr = Math.min(r, h / 2, w);
	return `M${x},${y}H${x + w - rr}Q${x + w},${y} ${x + w},${y + rr}V${y + h - rr}Q${x + w},${y + h} ${x + w - rr},${y + h}H${x}Z`;
}
