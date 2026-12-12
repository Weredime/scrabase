<script lang="ts">
	// A number that counts up from zero when it appears, like postpercent's
	// leaderboard. Shows the final value at once for reduced-motion readers.
	import { onMount } from 'svelte';
	import { prefersReducedMotion, Tween } from 'svelte/motion';
	import { cubicOut } from 'svelte/easing';
	import { num } from '$lib/format';

	let { value, delay = 0, duration = 700, format = num }: {
		value: number;
		delay?: number;
		duration?: number;
		format?: (n: number) => string;
	} = $props();

	// svelte-ignore state_referenced_locally
	const shown = new Tween(prefersReducedMotion.current ? value : 0, { duration, easing: cubicOut });
	let mounted = false;
	onMount(() => {
		mounted = true;
		shown.set(value, { delay: prefersReducedMotion.current ? 0 : delay, duration: prefersReducedMotion.current ? 0 : duration });
	});
	// Later changes (live counts, a refresh) glide from the current value.
	$effect(() => {
		const v = value;
		if (mounted) shown.set(v, { duration: prefersReducedMotion.current ? 0 : duration });
	});
</script>

<span class="count" aria-label={format(value)}><span aria-hidden="true">{format(Math.round(shown.current))}</span></span>

<style>
	.count {
		font-variant-numeric: tabular-nums;
	}
</style>
