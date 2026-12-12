<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		title,
		subtitle,
		controls,
		children,
		level = 3
	}: {
		title: string;
		subtitle?: string;
		controls?: Snippet;
		children: Snippet<['chart' | 'table']>;
		level?: 2 | 3;
	} = $props();
	let view = $state<'chart' | 'table'>('chart');
</script>

<figure class="chart-frame">
	<figcaption class="cap">
		<div class="titles">
			<svelte:element this={level === 2 ? 'h2' : 'h3'} class="t">{title}</svelte:element>
			{#if subtitle}<p class="sub muted">{subtitle}</p>{/if}
		</div>
		<div class="ctrls">
			{#if controls}{@render controls()}{/if}
			<div class="seg" role="group" aria-label="{title}: view as">
				<button type="button" aria-pressed={view === 'chart'} onclick={() => (view = 'chart')}>Chart</button>
				<button type="button" aria-pressed={view === 'table'} onclick={() => (view = 'table')}>Table</button>
			</div>
		</div>
	</figcaption>
	{@render children(view)}
</figure>

<style>
	.chart-frame {
		margin: 0 0 8px;
		min-width: 0;
	}
	.cap {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		gap: 8px 12px;
		flex-wrap: wrap;
		margin-bottom: 10px;
	}
	.titles {
		min-width: 0;
	}
	.t {
		font-size: 1rem;
		margin: 0;
	}
	.sub {
		font-size: 0.82rem;
		margin: 2px 0 0;
	}
	.ctrls {
		display: flex;
		gap: 8px;
		flex-wrap: wrap;
		align-items: center;
	}
</style>
