<script lang="ts">
	import ChartFrame from '$components/ChartFrame.svelte';
	import ColumnChart from '$components/ColumnChart.svelte';
	import { num } from '$lib/format';
	import type { Card } from './cards';

	let { card, mode, heading = 'h2' }: { card: Card; mode: 'story' | 'list'; heading?: 'h2' | 'h3' } = $props();
	const barMax = $derived(Math.max(1, ...(card.bars ?? []).map((b) => b.value)));
</script>

<article class="card t-{card.tone}" class:story={mode === 'story'} class:list={mode === 'list'}>
	<div class="inner">
		<svelte:element this={heading} class="kicker">{card.kicker}</svelte:element>
		{#if card.big}
			<p class="big" class:text={card.bigText}>{card.big}</p>
		{/if}
		{#if card.unit}<p class="unit">{card.unit}</p>{/if}
		{#if card.image}
			<a class="thumb" href={card.image.href} tabindex="-1" aria-hidden="true">
				<img src={card.image.src} alt="" loading="lazy" referrerpolicy="no-referrer" />
			</a>
		{/if}
		{#if card.quote}<blockquote class="quote">{card.quote}</blockquote>{/if}
		{#each card.lines ?? [] as line (line)}<p class="line">{line}</p>{/each}
		{#if card.bars}
			<ul class="bars" aria-label="Posts by forum">
				{#each card.bars as b (b.label)}
					<li>
						<span class="bl">{#if b.href}<a href={b.href}>{b.label}</a>{:else}{b.label}{/if}</span>
						<span class="track" aria-hidden="true"><span class="fill" style:width="{(100 * b.value) / barMax}%"></span></span>
						<span class="bv num">{num(b.value)}</span>
					</li>
				{/each}
			</ul>
		{/if}
		{#if card.chart}
			{@const ch = card.chart}
			<div class="chart">
				<ChartFrame title={ch.title}>
					{#snippet children(view)}
						<ColumnChart data={ch.data} {view} valueName={ch.valueName} labelHeader={ch.labelHeader} height={mode === 'story' ? 200 : 180} />
					{/snippet}
				</ChartFrame>
			</div>
		{/if}
		{#if card.links?.length}
			<p class="links">
				{#each card.links as l (l.href)}<a class="pill" href={l.href}>{l.label}</a>{/each}
			</p>
		{/if}
	</div>
</article>

<style>
	.card {
		border-bottom: 8px solid rgba(0, 0, 0, 0.22);
		--wr-ink: #fff;
		--wr-ink-2: rgba(255, 255, 255, 0.86);
		--wr-line: rgba(255, 255, 255, 0.28);
		border-radius: 18px;
		color: var(--wr-ink);
		min-width: 0;
		position: relative;
		overflow: hidden;
		box-shadow: var(--shadow);
	}
	/* Three shades of the app's dark red; white text stays above 7:1 on all of them. */
	.t-a {
		background: linear-gradient(160deg, #a51d2d 0%, #6e1220 100%);
	}
	.t-b {
		background: linear-gradient(200deg, #7d1522 0%, #3a0a12 100%);
	}
	.t-c {
		background: linear-gradient(140deg, #8c1826 0%, #4f0d17 70%, #2f070d 100%);
	}
	.t-paper {
		--wr-ink: var(--ink);
		--wr-ink-2: var(--ink-2);
		--wr-line: var(--border);
		background: var(--surface);
		border: 1px solid var(--border);
	}
	.inner {
		height: 100%;
		display: flex;
		flex-direction: column;
		justify-content: center;
		gap: 6px;
		padding: 28px 30px;
		overflow-y: auto;
	}
	.story .inner {
		padding: 40px clamp(22px, 6vw, 64px);
	}
	.list .inner {
		justify-content: flex-start;
		padding: 20px 22px;
	}
	.kicker {
		font-family: var(--display);
		margin: 0;
		font-size: 0.85rem;
		font-weight: 700;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--wr-ink-2);
	}
	.big {
		font-family: var(--display);
		margin: 2px 0 0;
		font-weight: 800;
		line-height: 1;
		letter-spacing: -0.02em;
		font-variant-numeric: tabular-nums;
		font-size: clamp(3.2rem, 13vw, 6.5rem);
		overflow-wrap: anywhere;
	}
	.big.text {
		font-size: clamp(2rem, 7.5vw, 3.6rem);
		line-height: 1.08;
	}
	.list .big {
		font-size: 3rem;
	}
	.list .big.text {
		font-size: 1.8rem;
	}
	.unit {
		font-family: var(--display);
		margin: 4px 0 6px;
		font-size: 1.15rem;
		font-weight: 700;
		color: var(--wr-ink-2);
		overflow-wrap: anywhere;
	}
	.line {
		margin: 4px 0 0;
		font-size: 1.05rem;
		max-width: 38em;
		color: var(--wr-ink-2);
	}
	.story .line {
		font-size: 1.12rem;
	}
	.quote {
		margin: 10px 0 4px;
		padding: 10px 14px;
		border-left: 4px solid var(--wr-line);
		background: rgba(0, 0, 0, 0.16);
		border-radius: 0 10px 10px 0;
		font-size: 1rem;
		font-style: italic;
		max-width: 38em;
		overflow-wrap: anywhere;
	}
	.thumb {
		display: block;
		width: min(320px, 100%);
		aspect-ratio: 4 / 3;
		border-radius: 10px;
		overflow: hidden;
		margin: 10px 0 4px;
		background: rgba(0, 0, 0, 0.2);
	}
	.thumb img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.bars {
		list-style: none;
		padding: 0;
		margin: 12px 0 0;
		display: grid;
		gap: 7px;
		max-width: 36em;
	}
	.bars li {
		display: grid;
		grid-template-columns: minmax(0, 11em) minmax(40px, 1fr) auto;
		align-items: center;
		gap: 10px;
		font-size: 0.92rem;
	}
	.bl {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.bl a {
		color: var(--wr-ink);
	}
	.track {
		height: 10px;
	}
	.fill {
		display: block;
		height: 100%;
		background: var(--wr-ink);
		border-radius: 0 4px 4px 0;
		opacity: 0.85;
	}
	.t-paper .fill {
		background: var(--series);
	}
	.bv {
		font-weight: 700;
		color: var(--wr-ink-2);
	}
	.chart {
		margin-top: 12px;
		min-width: 0;
	}
	.links {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin: 14px 0 0;
	}
	.pill {
		font-family: var(--display);
		display: inline-flex;
		align-items: center;
		min-height: 36px;
		padding: 6px 16px;
		border-radius: 999px;
		border: 1px solid var(--wr-line);
		color: var(--wr-ink);
		font-weight: 700;
		font-size: 0.9rem;
		background: rgba(255, 255, 255, 0.08);
	}
	.pill:hover {
		background: rgba(255, 255, 255, 0.18);
		text-decoration: none;
	}
	.t-paper .pill {
		color: var(--link);
		background: transparent;
		border-color: var(--border-strong);
	}
	.card:not(.t-paper) :focus-visible {
		outline-color: #fff;
	}
	@media (max-width: 480px) {
		.story .inner {
			padding: 28px 20px;
		}
		.bars li {
			grid-template-columns: minmax(0, 8em) minmax(30px, 1fr) auto;
		}
	}
</style>
