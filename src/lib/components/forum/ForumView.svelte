<script lang="ts">
	import ErrorState from '$components/ErrorState.svelte';
	import { forumHref, forumSearchHref, forumsHref, leaderboardsHref } from '$lib/links';
	import { num } from '$lib/format';
	import { get } from '$lib/resource.svelte';
	import type { Forum } from '$lib/types';
	import Crumbs from './Crumbs.svelte';
	import TopicPage from './TopicPage.svelte';
	import Pager from '$components/Pager.svelte';
	import MetaBadges from '$components/MetaBadges.svelte';

	let { id, page }: { id: number; page: number } = $props();
	const PER = 25;
	// svelte-ignore state_referenced_locally
	const forum = get<Forum>(`/forums/forum/${id}`);
	const pages = $derived(forum.data?.topic_count ? Math.ceil(forum.data.topic_count / PER) : null);
	let hasMore = $state(false);
</script>

<svelte:head><title>{forum.data?.name ?? 'Forum'} · Scrabase</title></svelte:head>

<Crumbs items={[{ href: forumsHref(), label: 'Forums' }, { label: forum.data?.name ?? `Forum ${id}` }]} />

{#if forum.error}
	<div class="box" data-cat="forums"><div class="box-body"><ErrorState error={forum.error} retry={forum.retry} what={`forum ${id}`} /></div></div>
{:else}
	<header class="ph">
		<h1>{forum.data?.name ?? (forum.loading ? '…' : `Forum ${id}`)} <MetaBadges meta={forum.data?._meta} /></h1>
		{#if forum.data}
			<p class="muted">
				{forum.data.description ?? ''}
				{num(forum.data.topic_count)} topics · {num(forum.data.post_count)} posts ·
				<a href={leaderboardsHref(id)}>Top posters</a> ·
				<a href={forumSearchHref({ forum: id })}>Search this forum</a>
			</p>
		{/if}
	</header>
	<section class="box" data-cat="forums">
		{#key page}
			<TopicPage {id} {page} per={PER} bind:hasMore />
		{/key}
	</section>
	<Pager {page} {hasMore} total={pages} href={(p) => forumHref(id, p)} />
{/if}

<style>
	.ph {
		margin-bottom: 14px;
	}
	.ph h1 {
		margin-bottom: 4px;
	}
	.ph p {
		margin: 0;
	}
</style>
