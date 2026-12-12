<script lang="ts">
	// Single-series column chart. One y-axis from zero, columns <= 24px wide
	// with a 4px rounded top and square base, hairline grid, labels on the
	// tallest and the latest column only, and a tooltip on every column.
	import { columnPath, niceTicks } from '$lib/chart';
	import { compact, num } from '$lib/format';

	type Datum = { label: string; value: number; partial?: boolean; long?: string };
	let {
		data,
		view = 'chart',
		valueName,
		height = 220,
		labelHeader = 'Period'
	}: {
		data: Datum[];
		view?: 'chart' | 'table';
		valueName: string;
		height?: number;
		labelHeader?: string;
	} = $props();

	let width = $state(600);
	let hover = $state<number | null>(null);

	const max = $derived(Math.max(0, ...data.map((d) => d.value)));
	const ticks = $derived(niceTicks(max, 4));
	const top = $derived(ticks[ticks.length - 1] || 1);
	const m = $derived({ t: 22, r: 6, b: 26, l: Math.max(30, ...ticks.map((t) => compact(t).length * 7 + 10)) });
	const pw = $derived(Math.max(10, width - m.l - m.r));
	const ph = $derived(height - m.t - m.b);
	const band = $derived(pw / Math.max(1, data.length));
	const bw = $derived(Math.max(2, Math.min(24, band * 0.62)));
	const y = (v: number) => m.t + ph - (v / top) * ph;
	const cx = (i: number) => m.l + band * i + band / 2;
	const every = $derived(Math.max(1, Math.ceil(42 / band)));
	const maxIdx = $derived(data.reduce((b, d, i) => (d.value > data[b].value ? i : b), 0));
	// Label the peak and the latest column only; drop the latest if it would
	// collide with the peak's label.
	const labelled = $derived.by(() => {
		const last = data.length - 1;
		const set = new Set([maxIdx]);
		if (last !== maxIdx && (last - maxIdx) * band >= 44) set.add(last);
		return set;
	});
	const tipX = $derived(hover === null ? 0 : Math.min(Math.max(cx(hover), 70), width - 70));
</script>

{#if view === 'table'}
	<div class="table-wrap">
		<table class="data">
			<thead><tr><th scope="col">{labelHeader}</th><th scope="col" class="r">{valueName}</th></tr></thead>
			<tbody>
				{#each data as d (d.label)}
					<tr><td>{d.long ?? d.label}{d.partial ? ' (so far)' : ''}</td><td class="r">{num(d.value)}</td></tr>
				{/each}
			</tbody>
		</table>
	</div>
{:else}
	<div class="plot" bind:clientWidth={width} style:height="{height}px">
		<svg {width} {height} role="img" aria-label="{valueName} by {labelHeader.toLowerCase()}, column chart. Use the Table view for exact values.">
			{#each ticks as t (t)}
				<line class="grid" x1={m.l} x2={width - m.r} y1={y(t)} y2={y(t)} />
				<text class="tick" x={m.l - 8} y={y(t)} dy="0.32em" text-anchor="end">{compact(t)}</text>
			{/each}
			<line class="axis" x1={m.l} x2={width - m.r} y1={y(0)} y2={y(0)} />
			{#each data as d, i (d.label)}
				<path
					class="col"
					class:partial={d.partial}
					class:hot={hover === i}
					d={columnPath(cx(i) - bw / 2, y(d.value), bw, y(0) - y(d.value))}
				/>
				{#if (data.length - 1 - i) % every === 0}
					<text class="tick" x={cx(i)} y={height - 8} text-anchor="middle"
						>{d.label}{d.partial ? '*' : ''}</text
					>
				{/if}
				{#if labelled.has(i) && d.value > 0 && band >= 14}
					<text class="val" x={cx(i)} y={y(d.value) - 6} text-anchor="middle">{compact(d.value)}</text>
				{/if}
			{/each}
			{#each data as d, i (d.label)}
				<!-- Each column is a focusable graphic so keyboard users get the same tooltip as hover. -->
				<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
				<rect
					class="hit"
					x={m.l + band * i}
					y={m.t}
					width={band}
					height={ph}
					tabindex="0"
					role="img"
					aria-label="{d.long ?? d.label}{d.partial ? ' (so far)' : ''}: {num(d.value)} {valueName.toLowerCase()}"
					onpointerenter={() => (hover = i)}
					onpointerleave={() => (hover = null)}
					onfocus={() => (hover = i)}
					onblur={() => (hover = null)}
				/>
			{/each}
		</svg>
		{#if hover !== null}
			{@const d = data[hover]}
			<div class="tip" style:left="{tipX}px" style:top="{Math.max(0, y(d.value) - 58)}px" aria-hidden="true">
				<strong>{num(d.value)}</strong>
				<span>{d.long ?? d.label}{d.partial ? ' · so far' : ''}</span>
			</div>
		{/if}
	</div>
{/if}

<style>
	.plot {
		position: relative;
		width: 100%;
		min-width: 0;
	}
	svg {
		display: block;
		overflow: visible;
	}
	.grid {
		stroke: var(--grid);
		stroke-width: 1;
		shape-rendering: crispEdges;
	}
	.axis {
		stroke: var(--axis);
		stroke-width: 1;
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
	.col {
		fill: var(--series);
		transition: opacity 0.1s;
	}
	.col.partial {
		opacity: 0.4;
	}
	.col.hot {
		opacity: 0.8;
	}
	.col.partial.hot {
		opacity: 0.3;
	}
	.hit {
		fill: transparent;
		outline: none;
	}
	.hit:focus-visible {
		stroke: var(--focus);
		stroke-width: 2;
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
	}
</style>
