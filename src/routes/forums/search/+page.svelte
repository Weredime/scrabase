<script lang="ts">
	// Forum search, like ocular: /forums/search?q=&sort=&author=&forum=
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import SearchResults from '$components/forum/SearchResults.svelte';
	import { forumSearchHref, forumsHref } from '$lib/links';
	import { get } from '$lib/resource.svelte';
	import type { Category, Page } from '$lib/types';

	const cats = get<Page<Category>>('/forums', { limit: 100 });

	const params = $derived({
		q: page.url.searchParams.get('q')?.trim() ?? '',
		sort: page.url.searchParams.get('sort') ?? 'relevance',
		author: page.url.searchParams.get('author')?.trim() ?? '',
		forum: page.url.searchParams.get('forum') ?? ''
	});

	// The form's fields, filled from the URL and submitted back into it.
	let q = $state('');
	let sort = $state('relevance');
	let author = $state('');
	let forum = $state('');
	$effect(() => {
		({ q, sort, author, forum } = params);
	});

	function submit(e: SubmitEvent) {
		e.preventDefault();
		if (!q.trim()) return;
		goto(forumSearchHref({ q: q.trim(), sort: sort === 'relevance' ? undefined : sort, author: author.trim() || undefined, forum: forum || undefined }), { keepFocus: true });
	}

</script>

<svelte:head><title>{params.q ? `${params.q} · Forum search` : 'Forum search'} · Scrabase</title></svelte:head>

<header class="ph">
	<p class="crumbs small"><a href={forumsHref()}>Forums</a> › Search</p>
	<h1>Search the forums</h1>
</header>

<form class="search box" role="search" onsubmit={submit}>
	<div class="main">
		<label class="visually-hidden" for="fs-q">Search</label>
		<input id="fs-q" type="search" bind:value={q} placeholder="Search forum posts" autocomplete="off" required maxlength="200" />
		<button class="btn" type="submit">Search</button>
	</div>
	<div class="opts">
		<label>
			<span>Sort</span>
			<select bind:value={sort}>
				<option value="relevance">Best match</option>
				<option value="newest">Newest</option>
				<option value="oldest">Oldest</option>
			</select>
		</label>
		<label>
			<span>By</span>
			<input type="text" bind:value={author} placeholder="Any user" maxlength="50" autocomplete="off" />
		</label>
		<label>
			<span>In</span>
			<select bind:value={forum}>
				<option value="">All forums</option>
				{#if cats.data}
					{#each cats.data.data as c (c.id)}
						<optgroup label={c.name ?? `Category ${c.id}`}>
							{#each c.forums as f (f.id)}<option value={String(f.id)}>{f.name ?? `Forum ${f.id}`}</option>{/each}
						</optgroup>
					{/each}
				{/if}
			</select>
		</label>
	</div>
	<p class="hint muted small">Use "quotes" for an exact phrase and -word to leave a word out.</p>
</form>

{#if params.q}
	{#key JSON.stringify(params)}
		<SearchResults {...params} />
	{/key}
{/if}

<style>
	.ph {
		margin-bottom: 14px;
	}
	.crumbs {
		margin: 0 0 4px;
	}
	.search {
		padding: 14px;
		margin-bottom: 18px;
	}
	.main {
		display: flex;
		gap: 8px;
	}
	input,
	select {
		font-family: var(--display);
		font-weight: 500;
		font: inherit;
		padding: 7px 14px;
		border-radius: 999px;
		border: 2px solid var(--border);
		border-bottom-width: 4px;
		background: var(--surface);
		color: var(--ink);
		min-height: 40px;
		min-width: 0;
	}
	.main input {
		flex: 1;
	}
	.opts {
		display: flex;
		flex-wrap: wrap;
		gap: 10px 16px;
		margin-top: 10px;
	}
	.opts label {
		display: flex;
		align-items: center;
		gap: 8px;
		font-size: 0.9rem;
		font-weight: 700;
	}
	.opts select,
	.opts input {
		min-height: 34px;
		padding: 4px 12px;
		max-width: 220px;
	}
	.hint {
		margin: 10px 0 0;
	}
	@media (max-width: 560px) {
		.opts label {
			width: 100%;
		}
		.opts select,
		.opts input {
			flex: 1;
			max-width: none;
		}
	}
</style>
