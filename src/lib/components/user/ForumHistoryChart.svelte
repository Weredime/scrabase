<script lang="ts">
	import ChartFrame from '$components/ChartFrame.svelte';
	import ErrorState from '$components/ErrorState.svelte';
	import LineChart from '$components/LineChart.svelte';
	import Skeleton from '$components/Skeleton.svelte';
	import { api } from '$lib/api';
	import { Resource } from '$lib/resource.svelte';
	import type { ForumCount, ForumHistory } from '$lib/types';

	let { enc, forums, firstPost }: { enc: string; forums: ForumCount[]; firstPost: string | null } = $props();

	type Interval = 'day' | 'week' | 'month';
	let interval = $state<Interval>('month');
	let forum = $state<string>('');

	const spanDays = $derived(
		firstPost ? Math.min(7300, Math.ceil((Date.now() - new Date(firstPost).getTime()) / 864e5) + 31) : 7300
	);
	const days = $derived(interval === 'day' ? Math.min(spanDays, 180) : interval === 'week' ? Math.min(spanDays, 1095) : spanDays);
	const windowText = $derived(
		interval === 'day' ? 'last 6 months, by day' : interval === 'week' ? 'last 3 years, by week' : 'whole history, by month'
	);

	const hist = new Resource<ForumHistory>((signal) =>
		api<ForumHistory>(`/users/${enc}/forum-history`, { interval, days, forum: forum || undefined }, { signal })
	);
	let first = true;
	$effect(() => {
		void interval;
		void days;
		void forum;
		if (first) {
			first = false;
			return;
		}
		hist.load();
	});

	const pts = $derived((hist.data?.points ?? []).map((p) => ({ t: new Date(p.at).getTime(), v: p.posts })));
	const fmtT = $derived((t: number) => {
		const d = new Date(t);
		return interval === 'month'
			? d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })
			: interval === 'week'
				? 'Week of ' + d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
				: d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
	});
	const forumName = $derived(forums.find((f) => String(f.forum?.id) === forum)?.forum?.name);
</script>

<ChartFrame
	title="Forum posts over time"
	subtitle="Running total{forumName ? ` in ${forumName}` : ''}, {windowText}."
>
	{#snippet controls()}
		<label class="visually-hidden" for="fh-forum">Forum</label>
		<select id="fh-forum" bind:value={forum}>
			<option value="">All forums</option>
			{#each forums as f (f.forum?.id)}
				{#if f.forum}<option value={String(f.forum.id)}>{f.forum.name}</option>{/if}
			{/each}
		</select>
		<div class="seg" role="group" aria-label="Interval">
			{#each ['day', 'week', 'month'] as const as iv (iv)}
				<button type="button" aria-pressed={interval === iv} onclick={() => (interval = iv)}>
					{iv[0].toUpperCase() + iv.slice(1)}
				</button>
			{/each}
		</div>
	{/snippet}
	{#snippet children(view)}
		{#if hist.error}
			<ErrorState error={hist.error} retry={hist.retry} what="the post history" />
		{:else if !hist.data}
			<Skeleton kind="chart" />
		{:else}
			<div class="frame" class:refetch={hist.loading}>
				<LineChart data={pts} {view} valueName="Posts" {fmtT} timeHeader={interval === 'month' ? 'Month' : interval === 'week' ? 'Week' : 'Day'} />
			</div>
		{/if}
	{/snippet}
</ChartFrame>

<style>
	select {
		font-family: var(--display);
		font-weight: 500;
		font: inherit;
		font-size: 0.85rem;
		padding: 4px 10px;
		border-radius: 999px;
		border: 2px solid var(--border);
		border-bottom-width: 4px;
		background: var(--surface);
		color: var(--ink);
		max-width: 180px;
		min-height: 32px;
	}
	.frame {
		transition: opacity 0.15s;
	}
	.frame.refetch {
		opacity: 0.5;
	}
</style>
