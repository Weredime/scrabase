<script lang="ts">
	import PagedList from '$components/PagedList.svelte';
	import UserCard from '$components/UserCard.svelte';
	import { Paged } from '$lib/resource.svelte';
	import type { Follower } from '$lib/types';

	let { path, what, empty }: { path: string; what: string; empty: string } = $props();
	// svelte-ignore state_referenced_locally
	const list = new Paged<Follower>(path, {}, 40);
</script>

<PagedList {list} layout="users" {what} {empty} key={(f) => f.user.id}>
	{#snippet item(f)}<UserCard user={f.user} />{/snippet}
</PagedList>
