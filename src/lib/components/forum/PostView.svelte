<script lang="ts">
	import ErrorState from '$components/ErrorState.svelte';
	import PagedList from '$components/PagedList.svelte';
	import Skeleton from '$components/Skeleton.svelte';
	import { ago, dateTime } from '$lib/format';
	import { forumsHref, scratchPost, topicHref } from '$lib/links';
	import { get, Paged } from '$lib/resource.svelte';
	import { sanitizeHtml } from '$lib/sanitize';
	import type { Post, Snapshot } from '$lib/types';
	import Crumbs from './Crumbs.svelte';
	import PostCard from './PostCard.svelte';

	let { id }: { id: number } = $props();
	// svelte-ignore state_referenced_locally
	const post = get<Post>(`/forums/post/${id}`);
	// svelte-ignore state_referenced_locally
	const revs = new Paged<Snapshot>(`/forums/post/${id}/revisions`, {}, 10);
	const topicPage = $derived(post.data?.position ? Math.ceil(post.data.position / 20) : 1);
	const str = (v: unknown) => (typeof v === 'string' ? v : null);
</script>

<svelte:head><title>Post #{id} · Scrabase</title></svelte:head>

<Crumbs
	items={[
		{ href: forumsHref(), label: 'Forums' },
		...(post.data?.topic_id ? [{ href: topicHref(post.data.topic_id, topicPage), label: `Topic ${post.data.topic_id}` }] : []),
		{ label: `Post #${id}` }
	]}
/>

{#if post.loading && !post.data}
	<div class="box" data-cat="forums"><div class="box-body"><Skeleton count={5} /></div></div>
{:else if post.error}
	<div class="box" data-cat="forums"><div class="box-body">
		<ErrorState error={post.error} retry={post.retry} what={`post #${id}`}>
			{#snippet notFound()}
				<p class="muted">It may not be archived yet.</p>
				<a class="btn ghost" href={scratchPost(id)} target="_blank" rel="noopener noreferrer">Look on scratch.mit.edu</a>
			{/snippet}
		</ErrorState>
	</div></div>
{:else if post.data}
	<h1 class="h">Post #{id}</h1>
	{#if post.data.topic_id}
		<p class="muted small back"><a href="{topicHref(post.data.topic_id, topicPage)}#p{id}">← Back to the topic</a></p>
	{/if}
	<PostCard post={post.data} revisionsLink={false} />

	<section class="box" data-cat="forums">
		<div class="box-head"><h2>Revisions</h2></div>
		<div class="box-body">
			<PagedList list={revs} what="revisions" empty="No earlier versions recorded." key={(s, i) => s.captured_at + i}>
				{#snippet item(s, i)}
					<div class="rev">
						<p class="when">
							<strong>{dateTime(s.captured_at)}</strong>
							<span class="muted small">{ago(s.captured_at)}</span>
							{#if i === 0}<span class="badge">Latest</span>{/if}
							{#if str(s.data.editor_username)}<span class="muted small">edited by {str(s.data.editor_username)}</span>{/if}
						</p>
						{#if str(s.data.content_html)}
							<div class="post-html">{@html sanitizeHtml(str(s.data.content_html))}</div>
						{:else if str(s.data.bbcode)}
							<pre class="bb">{str(s.data.bbcode)}</pre>
						{:else}
							<p class="muted small">No content in this version.</p>
						{/if}
						{#if str(s.data.bbcode)}
							<details><summary>BBCode source</summary><pre class="bb">{str(s.data.bbcode)}</pre></details>
						{/if}
					</div>
				{/snippet}
			</PagedList>
		</div>
	</section>
{/if}

<style>
	.h {
		font-size: 1.5rem;
		margin-bottom: 2px;
	}
	.back {
		margin-bottom: 12px;
	}
	.when {
		display: flex;
		gap: 10px;
		flex-wrap: wrap;
		align-items: baseline;
		margin: 0 0 6px;
	}
	.bb {
		white-space: pre-wrap;
		overflow-wrap: anywhere;
		font-size: 0.8rem;
		background: var(--surface-2);
		border: 1px solid var(--border);
		border-radius: 6px;
		padding: 8px 10px;
		max-height: 300px;
		overflow: auto;
	}
	details summary {
		cursor: pointer;
		color: var(--link);
		font-size: 0.85rem;
		font-weight: 700;
		margin-top: 8px;
	}
</style>
