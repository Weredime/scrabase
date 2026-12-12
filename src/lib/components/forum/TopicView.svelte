<script lang="ts">
	import StickyPin from './StickyPin.svelte';
	import ErrorState from '$components/ErrorState.svelte';
	import MetaBadges from '$components/MetaBadges.svelte';
	import Pager from '$components/Pager.svelte';
	import UserLink from '$components/UserLink.svelte';
	import { num } from '$lib/format';
	import { forumsHref, scratchTopic, topicHref } from '$lib/links';
	import { get } from '$lib/resource.svelte';
	import type { Topic } from '$lib/types';
	import Crumbs from './Crumbs.svelte';
	import ForumName from './ForumName.svelte';
	import PostsPage from './PostsPage.svelte';

	let { id, page }: { id: number; page: number } = $props();
	const PER = 20;
	// svelte-ignore state_referenced_locally
	const topic = get<Topic>(`/forums/topic/${id}`);
	const title = $derived(topic.data?.title ?? `Topic #${id}`);
	const pages = $derived(topic.data?.reply_count != null ? Math.ceil((topic.data.reply_count + 1) / PER) : null);
	let hasMore = $state(false);
</script>

<svelte:head><title>{title} · Scrabase</title></svelte:head>

{#if topic.data?.forum_id}
	<ForumName forumId={topic.data.forum_id} extra={[{ label: title }]} />
{:else}
	<Crumbs items={[{ href: forumsHref(), label: 'Forums' }, { label: title }]} />
{/if}

{#if topic.error}
	<div class="box" data-cat="forums"><div class="box-body">
		<ErrorState error={topic.error} retry={topic.retry} what={`topic #${id}`}>
			{#snippet notFound()}
				<p class="muted">It may not be archived yet.</p>
				<a class="btn ghost" href={scratchTopic(id)} target="_blank" rel="noopener noreferrer">Look on scratch.mit.edu</a>
			{/snippet}
		</ErrorState>
	</div></div>
{:else}
	<header class="ph">
		<h1>
			{topic.data ? title : '…'}
			{#if topic.data?.sticky}<StickyPin />{/if}
			{#if topic.data?.closed}<span class="badge neutral">Closed</span>{/if}
			<MetaBadges meta={topic.data?._meta} />
		</h1>
		{#if topic.data}
			<p class="muted">
				Started by <UserLink user={topic.data.author} /> · {num(topic.data.reply_count)} replies ·
				{num(topic.data.view_count)} views ·
				<a href={scratchTopic(id)} target="_blank" rel="noopener noreferrer">On Scratch ↗</a>
			</p>
		{/if}
	</header>
	<Pager {page} {hasMore} total={pages} href={(p) => topicHref(id, p)} />
	{#key page}
		<PostsPage {id} {page} per={PER} bind:hasMore />
	{/key}
	<Pager {page} {hasMore} total={pages} href={(p) => topicHref(id, p)} />
{/if}

<style>
	.ph {
		margin-bottom: 24px;
	}
	.ph h1 {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px 10px;
		font-size: 1.6rem;
		margin-bottom: 4px;
	}
	.ph p {
		margin: 0;
	}
</style>
