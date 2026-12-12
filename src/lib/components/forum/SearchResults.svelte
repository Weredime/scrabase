<script lang="ts">
	// One forum search's results, with "Show more". Keyed by the parent on its parameters.
	import ErrorState from '$components/ErrorState.svelte';
	import Skeleton from '$components/Skeleton.svelte';
	import { ago, dateTime, num } from '$lib/format';
	import { forumHref, postHref, topicHref, userHref } from '$lib/links';
	import { Paged } from '$lib/resource.svelte';
	import type { SearchHit } from '$lib/types';

	let { q, sort, author, forum }: { q: string; sort: string; author: string; forum: string } = $props();
	// svelte-ignore state_referenced_locally
	const list = new Paged<SearchHit>(
		'/forums/search',
		{ q, sort, ...(author ? { author } : {}), ...(forum ? { forum } : {}) },
		25
	);
</script>

<section class="results" aria-live="polite">
	{#if list.items.length === 0 && list.loading}
		<div class="box" data-cat="forums"><div class="box-body"><Skeleton count={6} /></div></div>
	{:else if list.items.length === 0 && list.error}
		<div class="box" data-cat="forums"><div class="box-body"><ErrorState error={list.error} retry={list.retry} what="search results" /></div></div>
	{:else if list.items.length === 0}
		<div class="box" data-cat="forums"><div class="box-body"><p class="muted">No posts match "{q}".</p></div></div>
	{:else}
		<ol class="hits">
			{#each list.items as h (h.id)}
				<li data-cat="forums" class="box hit">
					<p class="title">
						<a href={postHref(h.id)}>{@html h.title_snippet || h.topic.title || `Topic ${h.topic.id}`}</a>
						{#if h.position && h.position > 1}<span class="muted small">reply #{num(h.position - 1)}</span>{/if}
					</p>
					<p class="meta small muted">
						{#if h.author.username}<a href={userHref(h.author.username, 'forum')}>{h.author.username}</a>{:else}Unknown user{/if}
						{#if h.forum?.id}· <a href={forumHref(h.forum.id)}>{h.forum.name}</a>{/if}
						{#if h.posted_at}· <time datetime={h.posted_at} title={dateTime(h.posted_at)}>{ago(h.posted_at)}</time>{/if}
						· <a href={topicHref(h.topic.id)}>Topic</a>
					</p>
					<!-- The API escapes the text and adds only <mark> around matches. -->
					<p class="snip">{@html h.snippet}</p>
				</li>
			{/each}
		</ol>
		<div class="more">
			{#if list.error}
				<p class="muted small" role="alert">Couldn't load more: {list.error.message}</p>
				<button class="btn ghost" type="button" onclick={list.retry}>Try again</button>
			{:else if list.hasMore}
				<button class="btn ghost" type="button" onclick={() => list.more()} disabled={list.loading}>
					{list.loading ? 'Loading…' : 'Show more'}
				</button>
			{/if}
		</div>
	{/if}
</section>

<style>
	.hits {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 10px;
	}
	.hit {
		padding: 12px 16px;
		margin: 0;
	}
	.title {
		margin: 0;
		font-weight: 700;
		overflow-wrap: anywhere;
	}
	.meta {
		margin: 2px 0 6px;
	}
	.snip {
		margin: 0;
		overflow-wrap: anywhere;
	}
	.hit :global(mark) {
		background: color-mix(in srgb, var(--brand) 22%, transparent);
		color: inherit;
		border-radius: 3px;
		padding: 0 1px;
	}
	.more {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 6px;
		padding: 16px;
	}
</style>
