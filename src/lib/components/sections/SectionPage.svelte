<script lang="ts" module>
	export type SectionTab =
		| { id: string; label: string; feed: 'projects' | 'studios' | 'project-comments' | 'studio-comments' | 'users' | 'profile-comments' }
		| { id: string; label: string; board: string; unit: string };
</script>

<script lang="ts">
	// A browse page for one kind of thing (projects, studios): a heading block
	// in its colour, tabs, and either a "newest" feed or a daily board.
	import { page } from '$app/state';
	import Board from '$components/forum/Board.svelte';
	import LatestFeed from '$components/latest/LatestFeed.svelte';
	import Tabs from '$components/Tabs.svelte';
	import { ago } from '$lib/format';
	import { get } from '$lib/resource.svelte';
	import type { BoardInfo } from '$lib/types';

	let {
		cat,
		eyebrow,
		title,
		lede,
		tabs,
		href
	}: {
		cat: string;
		eyebrow: string;
		title: string;
		lede?: string;
		tabs: SectionTab[];
		href: (tab?: string) => string;
	} = $props();

	const boards = get<BoardInfo[]>('/leaderboards');
	// svelte-ignore state_referenced_locally
	const current = $derived(tabs.find((t) => t.id === page.url.searchParams.get('tab')) ?? tabs[0]);
	const info = $derived('board' in current ? boards.data?.find((b) => b.key === current.board) : undefined);
</script>

<svelte:head><title>{current.label} · {eyebrow} · Scrabase</title></svelte:head>

<header class="section-hero" data-cat={cat}>
	{#if eyebrow !== title}<span class="eyebrow">{eyebrow}</span>{/if}
	<h1>{title}</h1>
	{#if lede}<p class="muted">{lede}</p>{/if}
</header>

<Tabs label={eyebrow} tabs={tabs.map((t) => ({ id: t.id, label: t.label }))} current={current.id}
	href={(id) => href(id === tabs[0].id ? undefined : id)} />

<section class="box" data-cat={cat} aria-label={current.label}>
	{#if 'board' in current}
		<div class="box-head">
			<h2>{info?.title ?? current.label}</h2>
			{#if info?.computed_at}<span class="muted small">Updated {ago(info.computed_at)}</span>{/if}
		</div>
		{#if info}
			<div class="box-body about">
				<p class="muted small">{info.description}</p>
				{#if info.caveat}<p class="muted small">{info.caveat}</p>{/if}
			</div>
		{/if}
		{#if info && !info.computed_at}
			<div class="box-body"><p class="muted">This list updates once a day and isn't ready yet.</p></div>
		{:else}
			{#key current.id}<Board path={`/leaderboards/${current.board}`} unit={current.unit} />{/key}
		{/if}
	{:else}
		<div class="box-body">
			{#key current.id}<LatestFeed kind={current.feed} />{/key}
		</div>
	{/if}
</section>

<style>
	.about {
		padding-bottom: 0;
	}
	.about p {
		margin: 0 0 4px;
	}
</style>
