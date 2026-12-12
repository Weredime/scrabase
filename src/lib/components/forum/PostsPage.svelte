<script lang="ts">
	import ErrorState from '$components/ErrorState.svelte';
	import Skeleton from '$components/Skeleton.svelte';
	import { get } from '$lib/resource.svelte';
	import type { Page, Post } from '$lib/types';
	import PostCard from './PostCard.svelte';

	let { id, page, per, hasMore = $bindable(false) }: { id: number; page: number; per: number; hasMore?: boolean } =
		$props();
	// svelte-ignore state_referenced_locally
	const posts = get<Page<Post>>(`/forums/topic/${id}/posts`, { limit: per, offset: (page - 1) * per });
	$effect(() => {
		if (posts.data) hasMore = posts.data.has_more;
	});
</script>

{#if posts.loading && !posts.data}
	{#each { length: 3 } as _, i (i)}
		<div class="box" data-cat="forums"><div class="box-body"><Skeleton count={4} /></div></div>
	{/each}
{:else if posts.error}
	<div class="box" data-cat="forums"><div class="box-body"><ErrorState error={posts.error} retry={posts.retry} what="the posts" /></div></div>
{:else if posts.data && posts.data.data.length === 0}
	<div class="box" data-cat="forums"><div class="box-body"><p class="muted">No posts archived on this page.</p></div></div>
{:else if posts.data}
	{#each posts.data.data as p (p.id)}
		<PostCard post={p} />
	{/each}
{/if}
