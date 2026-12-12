<script lang="ts">
	import { page } from '$app/state';
	import RecordsView from '$components/insights/RecordsView.svelte';
	import StatsView from '$components/insights/StatsView.svelte';
	import Tabs from '$components/Tabs.svelte';
	import { insightsHref } from '$lib/links';

	const TABS = [
		{ id: 'charts', label: 'Year by year' },
		{ id: 'records', label: 'Records' }
	];
	const current = $derived(page.url.searchParams.get('tab') === 'records' ? 'records' : 'charts');
</script>

<svelte:head><title>{current === 'records' ? 'Records' : 'Insights'} · Scrabase</title></svelte:head>

<header class="section-hero" data-cat="stats">
	<h1>Insights</h1>
</header>

<Tabs label="Insights" tabs={TABS} {current} href={(id) => insightsHref(id === 'charts' ? undefined : id)} />

{#key current}
	{#if current === 'records'}<RecordsView />{:else}<StatsView />{/if}
{/key}
