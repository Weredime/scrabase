<script lang="ts">
	// Single-series time line: 2px line, hairline grid, one y-axis, the latest
	// value labelled at the end, and a crosshair tooltip that snaps to the
	// nearest point (pointer or arrow keys).
	import { niceTicks, rangeTicks } from '$lib/chart';
	import { compact, date, num } from '$lib/format';

	type Pt = { t: number; v: number };
	let {
		data,
		view = 'chart',
		valueName,
		height = 220,
		zero = false,
		fmtT = (t: number) => date(new Date(t).toISOString()),
		timeHeader = 'Date'
	}: {
		data: Pt[];
		view?: 'chart' | 'table';
		valueName: string;
		height?: number;
		zero?: boolean;
		fmtT?: (t: number) => string;
		timeHeader?: string;
	} = $props();

	let width = $state(600);
	let hover = $state<number | null>(null);

	const vmin = $derived(Math.min(...data.map((d) => d.v)));
	const vmax = $derived(Math.max(...data.map((d) => d.v)));
	const ticks = $derived(zero || vmin === vmax ? niceTicks(Math.max(vmax, 1), 4) : rangeTicks(vmin, vmax, 4));
	const lo = $derived(ticks[0]);
	const hi = $derived(ticks[ticks.length - 1]);
	const endLabel = $derived(data.length ? compact(data[data.length - 1].v) : '');
	const m = $derived({
		t: 12,
		r: Math.max(16, endLabel.length * 7 + 14),
		b: 26,
		l: Math.max(30, ...ticks.map((t) => compact(t).length * 7 + 10))
	});
	const pw = $derived(Math.max(10, width - m.l - m.r));
	const ph = $derived(height - m.t - m.b);
	const t0 = $derived(data.length ? data[0].t : 0);
	const t1 = $derived(data.length ? data[data.length - 1].t : 1);
	const x = (t: number) => m.l + (t1 === t0 ? pw / 2 : ((t - t0) / (t1 - t0)) * pw);
	const y = (v: number) => m.t + ph - ((v - lo) / (hi - lo || 1)) * ph;

	const line = $derived(data.map((d, i) => `${i ? 'L' : 'M'}${x(d.t).toFixed(1)},${y(d.v).toFixed(1)}`).join(''));
	const area = $derived(
		data.length > 1 && lo === 0 ? `${line}L${x(t1).toFixed(1)},${y(0)}L${x(t0).toFixed(1)},${y(0)}Z` : ''
	);

	const xTicks = $derived.by(() => {
		if (data.length < 2) return [] as { t: number; label: string }[];
		const a = new Date(t0);
		const b = new Date(t1);
		const years = b.getUTCFullYear() - a.getUTCFullYear();
		const maxTicks = Math.max(2, Math.floor(pw / 70));
		const out: { t: number; label: string }[] = [];
		if (years >= 2) {
			const step = Math.max(1, Math.ceil(years / maxTicks));
			for (let yy = a.getUTCFullYear() + 1; yy <= b.getUTCFullYear(); yy += step)
				out.push({ t: Date.UTC(yy, 0, 1), label: String(yy) });
		} else {
			const months = (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + b.getUTCMonth() - a.getUTCMonth();
			if (months >= 2) {
				const step = Math.max(1, Math.ceil(months / maxTicks));
				for (let k = 1; k <= months; k += step) {
					const d = new Date(Date.UTC(a.getUTCFullYear(), a.getUTCMonth() + k, 1));
					out.push({
						t: +d,
						label: d.toLocaleDateString('en-GB', { month: 'short', year: '2-digit', timeZone: 'UTC' })
					});
				}
			} else {
				const span = t1 - t0;
				for (let k = 0; k <= Math.min(3, maxTicks - 1); k++) {
					const t = t0 + (span * k) / Math.min(3, maxTicks - 1);
					const d = new Date(t);
					out.push({
						t,
						label:
							span < 2 * 864e5
								? d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
								: d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
					});
				}
			}
		}
		return out.filter((tk) => tk.t >= t0 && tk.t <= t1);
	});

	function nearest(px: number) {
		let best = 0;
		let bd = Infinity;
		for (let i = 0; i < data.length; i++) {
			const dd = Math.abs(x(data[i].t) - px);
			if (dd < bd) {
				bd = dd;
				best = i;
			}
		}
		return best;
	}
	function move(e: PointerEvent) {
		const r = (e.currentTarget as SVGElement).getBoundingClientRect();
		hover = nearest(e.clientX - r.left);
	}
	function key(e: KeyboardEvent) {
		if (!data.length) return;
		if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
			e.preventDefault();
			const cur = hover ?? (e.key === 'ArrowRight' ? -1 : data.length);
			hover = Math.max(0, Math.min(data.length - 1, cur + (e.key === 'ArrowRight' ? 1 : -1)));
		} else if (e.key === 'Home') hover = 0;
		else if (e.key === 'End') hover = data.length - 1;
		else if (e.key === 'Escape') hover = null;
	}
	const last = $derived(data[data.length - 1]);
	const hp = $derived(hover === null ? null : data[hover]);
	const tipX = $derived(hp ? Math.min(Math.max(x(hp.t), 80), width - 80) : 0);
</script>

{#if view === 'table'}
	<div class="table-wrap tbl">
		<table class="data">
			<thead><tr><th scope="col">{timeHeader}</th><th scope="col" class="r">{valueName}</th></tr></thead>
			<tbody>
				{#each data as d, i (i)}
					<tr><td>{fmtT(d.t)}</td><td class="r">{num(d.v)}</td></tr>
				{/each}
			</tbody>
		</table>
	</div>
{:else if data.length === 0}
	<p class="muted small">No data points yet.</p>
{:else}
	<div
		class="plot"
		bind:clientWidth={width}
		style:height="{height}px"
		role="slider"
		tabindex="0"
		aria-label="{valueName} over time, line chart. Arrow keys step through points; the Table view lists every value."
		aria-valuemin={0}
		aria-valuemax={data.length - 1}
		aria-valuenow={hover ?? data.length - 1}
		aria-valuetext="{fmtT((hp ?? last).t)}: {num((hp ?? last).v)}"
		onkeydown={key}
		onblur={() => (hover = null)}
	>
		<svg {width} {height} aria-hidden="true" onpointermove={move} onpointerleave={() => (hover = null)}>
			{#each ticks as t (t)}
				<line class="grid" x1={m.l} x2={width - m.r} y1={y(t)} y2={y(t)} />
				<text class="tick" x={m.l - 8} y={y(t)} dy="0.32em" text-anchor="end">{compact(t)}</text>
			{/each}
			<line class="axis" x1={m.l} x2={width - m.r} y1={m.t + ph} y2={m.t + ph} />
			{#each xTicks as tk (tk.t)}
				<text class="tick" x={x(tk.t)} y={height - 8} text-anchor="middle">{tk.label}</text>
			{/each}
			<!-- Keyed on the data so new data draws in again from the left. -->
			{#key data}
				<g class="draw">
					{#if area}<path class="area" d={area} />{/if}
					<path class="line" d={line} />
				</g>
				<g class="end">
					<circle class="dot" cx={x(last.t)} cy={y(last.v)} r="4" />
					<text class="val" x={x(last.t) + 9} y={y(last.v)} dy="0.32em">{endLabel}</text>
				</g>
			{/key}
			{#if hp}
				<line class="cross" x1={x(hp.t)} x2={x(hp.t)} y1={m.t} y2={m.t + ph} />
				<circle class="dot" cx={x(hp.t)} cy={y(hp.v)} r="4" />
			{/if}
			<rect x={m.l} y={m.t} width={pw} height={ph} fill="transparent" />
		</svg>
		{#if hp}
			<div class="tip" style:left="{tipX}px" style:top="0px">
				<strong>{num(hp.v)}</strong>
				<span><i class="key"></i>{valueName} · {fmtT(hp.t)}</span>
			</div>
		{/if}
	</div>
{/if}

<style>
	/* The line and its area draw in from left to right in 0.5s; the end label follows. */
	.draw {
		animation: draw-in 0.5s linear both;
	}
	@keyframes draw-in {
		from {
			clip-path: inset(0 100% 0 0);
		}
		to {
			clip-path: inset(0 0 0 0);
		}
	}
	.end {
		animation: end-in 0.2s ease-out 0.45s both;
	}
	@keyframes end-in {
		from {
			opacity: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.draw,
		.end {
			animation: none;
		}
	}
	.plot {
		position: relative;
		width: 100%;
		min-width: 0;
		border-radius: 6px;
	}
	.tbl {
		max-height: 320px;
		overflow-y: auto;
	}
	svg {
		display: block;
		overflow: visible;
		touch-action: pan-y;
	}
	.grid {
		stroke: var(--grid);
		shape-rendering: crispEdges;
	}
	.axis {
		stroke: var(--axis);
		shape-rendering: crispEdges;
	}
	.tick {
		fill: var(--muted);
		font-size: 11px;
		font-variant-numeric: tabular-nums;
	}
	.val {
		fill: var(--ink-2);
		font-size: 11px;
		font-weight: 700;
		stroke: var(--surface);
		stroke-width: 3px;
		stroke-linejoin: round;
		paint-order: stroke;
	}
	.line {
		fill: none;
		stroke: var(--series);
		stroke-width: 2;
		stroke-linejoin: round;
		stroke-linecap: round;
	}
	.area {
		fill: var(--series-soft);
	}
	.dot {
		fill: var(--series);
		stroke: var(--surface);
		stroke-width: 2;
	}
	.cross {
		stroke: var(--axis);
		stroke-width: 1;
	}
	.tip {
		position: absolute;
		transform: translateX(-50%);
		pointer-events: none;
		background: var(--surface);
		border: 1px solid var(--border-strong);
		box-shadow: var(--shadow);
		border-radius: 8px;
		padding: 6px 10px;
		font-size: 0.8rem;
		display: flex;
		flex-direction: column;
		white-space: nowrap;
		z-index: 5;
	}
	.tip strong {
		font-size: 0.95rem;
		color: var(--ink);
	}
	.tip span {
		color: var(--ink-2);
		display: flex;
		align-items: center;
		gap: 6px;
	}
	.key {
		display: inline-block;
		width: 12px;
		height: 2px;
		background: var(--series);
		border-radius: 1px;
	}
</style>
