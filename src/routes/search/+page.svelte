<script lang="ts">
	// Search everything: Scratchers, projects and studios (by ID or link),
	// forum topics by title, and the best forum posts.
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import Avatar from '$components/Avatar.svelte';
	import ErrorState from '$components/ErrorState.svelte';
	import ProjectCard from '$components/ProjectCard.svelte';
	import Skeleton from '$components/Skeleton.svelte';
	import StudioCard from '$components/StudioCard.svelte';
	import UserCard from '$components/UserCard.svelte';
	import UserLink from '$components/UserLink.svelte';
	import { ago, avatarOf, num } from '$lib/format';
	import { forumHref, forumSearchHref, postHref, searchHref, topicHref } from '$lib/links';
	import { get } from '$lib/resource.svelte';
	import type { SearchAll } from '$lib/types';

	const q = $derived(page.url.searchParams.get('q')?.trim() ?? '');
	let input = $state('');
	$effect(() => {
		input = q;
	});
	function submit(e: SubmitEvent) {
		e.preventDefault();
		if (input.trim()) goto(searchHref(input.trim()), { keepFocus: true });
	}
	const found = $derived(q ? get<SearchAll>('/search', { q }) : null);
	const total = $derived(
		found?.data
			? found.data.users.length + found.data.projects.length + found.data.studios.length +
				found.data.topics.length + found.data.posts.length
			: 0
	);
</script>

<svelte:head><title>{q ? `${q} · Search` : 'Search'} · Scrabase</title></svelte:head>

<header class="section-hero" data-cat="users">
	<h1>{q ? `Results for “${q}”` : 'Search'}</h1>
	<p class="muted">Type a username, paste a link or ID, or search forum posts by their words.</p>
</header>

<form class="bigsearch" role="search" onsubmit={submit}>
	<label class="visually-hidden" for="search-q">Search</label>
	<input id="search-q" type="search" bind:value={input} placeholder="griffpatch, 10128407, a link, or some words" autocomplete="off" maxlength="200" />
	<button class="btn" type="submit">Search</button>
</form>

{#if found}
	{#if found.loading && !found.data}
		<div class="box"><div class="box-body"><Skeleton count={6} /></div></div>
	{:else if found.error}
		<div class="box"><div class="box-body"><ErrorState error={found.error} retry={found.retry} what="anything for that search" /></div></div>
	{:else if found.data}
		{@const d = found.data}
		{#if total === 0}
			<div class="box"><div class="box-body">
				<p>Nothing matched “{q}”.</p>
				<p class="muted small">Projects and studios can only be found by ID or link, not by title.</p>
			</div></div>
		{/if}
		{#if d.users.length}
			<section class="box" data-cat="users">
				<div class="box-head"><h2>Scratchers</h2></div>
				<div class="box-body grid users">{#each d.users as u (u.id)}<UserCard user={u} />{/each}</div>
			</section>
		{/if}
		{#if d.projects.length || d.studios.length}
			<div class="pair">
				{#if d.projects.length}
					<section class="box" data-cat="projects">
						<div class="box-head"><h2>Project</h2></div>
						<div class="box-body grid">{#each d.projects as p (p.id)}<ProjectCard project={p} />{/each}</div>
					</section>
				{/if}
				{#if d.studios.length}
					<section class="box" data-cat="studios">
						<div class="box-head"><h2>Studio</h2></div>
						<div class="box-body grid studios">{#each d.studios as s (s.id)}<StudioCard studio={s} />{/each}</div>
					</section>
				{/if}
			</div>
		{/if}
		{#if d.topics.length}
			<section class="box" data-cat="forums">
				<div class="box-head"><h2>Forum topics</h2></div>
				<ul class="rows box-body">
					{#each d.topics as t (t.id)}
						<li class="with-av play-avatars">
							<Avatar src={avatarOf(t.author)} name={t.author?.username} size={36} decorative still />
							<div>
								<a href={topicHref(t.id)} class="title">{t.title ?? `Topic ${t.id}`}</a>
								<span class="muted small"
									>by <UserLink user={t.author} />{#if t.forum?.id}{' '}in <a href={forumHref(t.forum.id)}>{t.forum.name}</a>{/if}
									· {num(t.reply_count ?? 0)} replies{#if t.last_post_at}{' '}· {ago(t.last_post_at)}{/if}</span
								>
							</div>
						</li>
					{/each}
				</ul>
			</section>
		{/if}
		{#if d.posts.length}
			<section class="box" data-cat="forums">
				<div class="box-head">
					<h2>Forum posts</h2>
					<a class="btn ghost small" href={forumSearchHref({ q })}>Search all posts</a>
				</div>
				<ul class="rows box-body">
					{#each d.posts as h (h.id)}
						<li>
							<a href={postHref(h.id)} class="title">{@html h.title_snippet || h.topic.title}</a>
							<span class="muted small">by <UserLink user={h.author} />{#if h.posted_at} · {ago(h.posted_at)}{/if}</span>
							<!-- escaped by the API, with <mark> around the matches -->
							<p class="snip">{@html h.snippet}</p>
						</li>
					{/each}
				</ul>
			</section>
		{/if}
	{/if}
{/if}

<style>
	.bigsearch {
		display: flex;
		gap: 8px;
		max-width: 760px;
		margin-bottom: 28px;
		background: var(--surface);
		border: 3px solid var(--border-strong);
		border-bottom-width: 6px;
		border-radius: 999px;
		padding: 5px 5px 5px 22px;
	}
	.bigsearch:focus-within {
		border-color: var(--c-users);
		border-bottom-color: var(--c-users-edge);
	}
	.bigsearch input {
		flex: 1;
		min-width: 0;
		border: 0;
		background: transparent;
		color: var(--ink);
		font: inherit;
		font-size: 1.1rem;
		outline: none;
	}
	.pair {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
		gap: var(--gap);
	}
	.rows {
		list-style: none;
		margin: 0;
	}
	.rows li {
		display: flex;
		flex-direction: column;
		gap: 2px;
		padding: 12px 0;
		border-top: 1px solid var(--border);
	}
	.rows li:first-child {
		border-top: 0;
		padding-top: 2px;
	}
	.rows li.with-av {
		flex-direction: row;
		align-items: center;
		gap: 12px;
	}
	.with-av > div {
		display: flex;
		flex-direction: column;
		gap: 2px;
		min-width: 0;
	}
	.title {
		font-weight: 700;
	}
	.snip {
		margin: 4px 0 0;
		overflow-wrap: anywhere;
	}
	.rows :global(mark) {
		background: var(--c-stats-soft);
		color: inherit;
		border-radius: 3px;
		padding: 0 1px;
	}
</style>
