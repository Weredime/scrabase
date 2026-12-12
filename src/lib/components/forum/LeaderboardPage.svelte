<script lang="ts">
	// The Scratchers section. `board` is 'posts' (forum posts, live: /scratchers
	// and /scratchers/forums/{id}), 'new' or 'profile-comments' (newest feeds),
	// or a daily board's key (/scratchers/{key}).
	import { goto } from '$app/navigation';
	import Board from '$components/forum/Board.svelte';
	import LatestFeed from '$components/latest/LatestFeed.svelte';
	import { ago } from '$lib/format';
	import { boardHref, leaderboardsHref, postsBoardHref } from '$lib/links';
	import { get } from '$lib/resource.svelte';
	import type { BoardInfo, Category, Page, PosterCountry } from '$lib/types';

	// For the forum-posts board, `forum` and/or `country` narrow it.
	let { board = 'posts', forum = '', country = '' }: { board?: string; forum?: string; country?: string } = $props();

	const cats = get<Page<Category>>('/forums', { limit: 100 });
	const boards = get<BoardInfo[]>('/leaderboards');
	const countries = get<PosterCountry[]>('/forums/leaderboard/countries');

	const forumName = $derived(
		cats.data?.data.flatMap((c) => c.forums).find((f) => String(f.id) === forum)?.name ?? (forum ? `Forum ${forum}` : '')
	);
	const info = $derived(boards.data?.find((b) => b.key === board));
	// Tab labels: the titles without the "Rising: " prefix, since the row says so.
	const label = (b: BoardInfo) => b.title.replace(/^Rising: /, '').replace(/^Most /, '');
	const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
	const people = $derived(boards.data?.filter((b) => (b.entity ?? 'user') === 'user') ?? []);
	const allTime = $derived(people.filter((b) => b.period === 'all'));
	const recent = $derived(people.filter((b) => b.period === '30d'));
	const FEEDS: Record<string, { title: string; kind: 'users' | 'profile-comments' }> = {
		new: { title: 'Newest accounts', kind: 'users' },
		'profile-comments': { title: 'Newest profile comments', kind: 'profile-comments' }
	};
	const feed = $derived(FEEDS[board]);

	const heading = $derived(
		board === 'posts'
			? [forumName ? `Forum posts in ${forumName}` : 'Forum posts', country && `from ${country}`]
					.filter(Boolean)
					.join(' ')
			: (feed?.title ?? info?.title ?? 'Leaderboard')
	);

	function pick(e: Event) {
		const v = (e.currentTarget as HTMLSelectElement).value;
		goto(postsBoardHref(v, country), { noScroll: true, keepFocus: true });
	}
	function pickCountry(e: Event) {
		const v = (e.currentTarget as HTMLSelectElement).value;
		goto(postsBoardHref(forum, v), { noScroll: true, keepFocus: true });
	}
</script>

<svelte:head><title>{heading} · Scratchers · Scrabase</title></svelte:head>

<header class="section-hero" data-cat="users">
	<h1>Scratchers</h1>
</header>

<nav class="tabs" aria-label="Scratchers">
	<div class="row">
		<span class="row-label">All time</span>
		<a href={leaderboardsHref()} class="tab" aria-current={board === 'posts' ? 'page' : undefined}>Forum posts</a>
		{#each allTime as b (b.key)}
			<a href={boardHref(b.key)} class="tab" aria-current={board === b.key ? 'page' : undefined}>{cap(label(b))}</a>
		{/each}
	</div>
	{#if recent.length}
		<div class="row">
			<span class="row-label">Last 30 days</span>
			{#each recent as b (b.key)}
				<a href={boardHref(b.key)} class="tab" aria-current={board === b.key ? 'page' : undefined}>{cap(label(b))}</a>
			{/each}
		</div>
	{/if}
	<div class="row">
		<span class="row-label">Newest</span>
		<a href={boardHref('new')} class="tab" aria-current={board === 'new' ? 'page' : undefined}>Accounts</a>
		<a href={boardHref('profile-comments')} class="tab" aria-current={board === 'profile-comments' ? 'page' : undefined}
			>Profile comments</a
		>
	</div>
</nav>

{#if board === 'posts'}
	<div class="filters">
		<label for="lb-forum">Forum</label>
		<select id="lb-forum" value={forum} onchange={pick}>
			<option value="">All forums</option>
			{#if cats.data}
				{#each cats.data.data as c (c.id)}
					<optgroup label={c.name ?? `Category ${c.id}`}>
						{#each c.forums as f (f.id)}<option value={String(f.id)}>{f.name ?? `Forum ${f.id}`}</option>{/each}
					</optgroup>
				{/each}
			{:else if forum}
				<option value={forum}>{forumName}</option>
			{/if}
		</select>
		<label for="lb-country">Country</label>
		<select id="lb-country" value={country} onchange={pickCountry}>
			<option value="">Everywhere</option>
			{#if countries.data}
				{#each countries.data as c (c.country)}<option value={c.country}>{c.country}</option>{/each}
			{:else if country}
				<option value={country}>{country}</option>
			{/if}
		</select>
	</div>
{/if}

<section class="box" data-cat="users">
	<div class="box-head">
		<h2>{heading}</h2>
		{#if info?.computed_at}<span class="muted small">Updated {ago(info.computed_at)}</span>{/if}
	</div>
	{#if info}
		<div class="box-body about">
			<p class="muted small">{info.description}</p>
			{#if info.caveat}<p class="muted small">{info.caveat}</p>{/if}
		</div>
	{/if}
	{#if feed}
		<div class="box-body">{#key board}<LatestFeed kind={feed.kind} />{/key}</div>
	{:else if board === 'posts'}
		{#key forum + '|' + country}
			<Board
				path={country
					? `/forums/leaderboard/country/${encodeURIComponent(country)}`
					: forum
						? `/forums/forum/${forum}/leaderboard`
						: '/forums/leaderboard'}
				params={country && forum ? { forum } : {}}
				tab="forum"
				empty={country
					? `No forum posters from ${country}${forumName ? ` in ${forumName}` : ''} yet.`
					: 'No posts archived in this forum yet.'}
			/>
		{/key}
	{:else if info && !info.computed_at}
		<div class="box-body"><p class="muted">This list updates once a day and isn't ready yet.</p></div>
	{:else}
		{#key board}
			<Board path={`/leaderboards/${board}`} unit={info ? cap(info.unit) : 'Total'} />
		{/key}
	{/if}
</section>

<style>
	.tabs {
		display: flex;
		flex-direction: column;
		gap: 8px;
		margin-bottom: 16px;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px;
	}
	.row-label {
		font-size: 0.8rem;
		font-weight: 700;
		color: var(--ink-2);
		min-width: 92px;
	}
	.tab {
		font-size: 0.88rem;
		font-weight: 700;
		padding: 5px 14px;
		border-radius: 999px;
		border: 1px solid var(--border-strong);
		background: var(--surface);
		color: var(--ink);
		text-decoration: none;
		min-height: 32px;
		display: inline-flex;
		align-items: center;
	}
	.tab:hover {
		border-color: var(--c-users);
	}
	.tab[aria-current='page'] {
		background: var(--c-users);
		border-color: var(--c-users);
		color: #fff;
	}
	.about {
		padding-bottom: 0;
	}
	.about p {
		margin: 0 0 4px;
	}
	.filters {
		display: flex;
		align-items: center;
		gap: 10px;
		margin-bottom: 16px;
		flex-wrap: wrap;
	}
	label {
		font-weight: 700;
		font-size: 0.9rem;
	}
	select {
		font-family: var(--display);
		font-weight: 500;
		font: inherit;
		padding: 6px 14px;
		border-radius: 999px;
		border: 2px solid var(--border);
		border-bottom-width: 4px;
		background: var(--surface);
		color: var(--ink);
		min-height: 38px;
		max-width: 100%;
	}
	@media (max-width: 560px) {
		.row-label {
			width: 100%;
		}
	}
</style>
