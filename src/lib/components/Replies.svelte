<script lang="ts">
	import { Paged } from '$lib/resource.svelte';
	import type { Comment } from '$lib/types';
	import CommentItem from './CommentItem.svelte';
	import PagedList from './PagedList.svelte';

	let { id }: { id: number } = $props();
	// svelte-ignore state_referenced_locally
	const list = new Paged<Comment>(`/comments/${id}/replies`, {}, 25);
</script>

<div class="replies">
	<PagedList {list} what="replies" empty="No replies archived yet." key={(c) => c.id}>
		{#snippet item(c)}<CommentItem comment={c} reply />{/snippet}
	</PagedList>
</div>

<style>
	.replies {
		margin-top: 10px;
		padding: 10px 0 0 14px;
		border-left: 3px solid var(--border);
	}
</style>
