<script lang="ts">
	// A thin horizontal bar for table cells: magnitude relative to a max. It
	// grows in from zero when it appears (after `delay` ms), like postpercent's
	// leaderboard bars; reduced-motion readers get it at full width at once.
	import { onMount } from 'svelte';

	let { value, max, label, delay = 0 }: { value: number; max: number; label?: string; delay?: number } = $props();
	const pct = $derived(max > 0 ? Math.max(0.5, (value / max) * 100) : 0);
	let grown = $state(false);
	onMount(() => {
		// Two frames so the browser paints the empty bar before the transition starts.
		const id = requestAnimationFrame(() => requestAnimationFrame(() => (grown = true)));
		return () => cancelAnimationFrame(id);
	});
</script>

<span class="mag" aria-hidden={label ? undefined : 'true'} title={label}>
	<span class="fill" style:width="{grown ? pct : 0}%" style:transition-delay="{delay}ms"></span>
</span>

<style>
	.mag {
		display: block;
		width: 100%;
		min-width: 60px;
		height: 10px;
	}
	.fill {
		display: block;
		height: 100%;
		background: var(--series);
		border-radius: 0 4px 4px 0;
		transition: width 0.7s cubic-bezier(0.22, 1, 0.36, 1);
	}
	@media (prefers-reduced-motion: reduce) {
		.fill {
			transition: none;
		}
	}
</style>
