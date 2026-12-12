<script lang="ts">
	import { Paged } from '$lib/resource.svelte';
	import type { Comment } from '$lib/types';
	import CommentItem from './CommentItem.svelte';
	import PagedList from './PagedList.svelte';

	let { path, what = 'comments', where = false, empty = 'No comments archived here yet.' }: {
		path: string;
		what?: string;
		where?: boolean;
		empty?: string;
	} = $props();
	// svelte-ignore state_referenced_locally
	const list = new Paged<Comment>(path, {}, 20);
</script>

<PagedList {list} {what} {empty} key={(c) => c.id}>
	{#snippet item(c)}<CommentItem comment={c} {where} />{/snippet}
</PagedList>
