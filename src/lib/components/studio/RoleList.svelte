<script lang="ts">
	import PagedList from '$components/PagedList.svelte';
	import UserCard from '$components/UserCard.svelte';
	import { Paged } from '$lib/resource.svelte';
	import type { StudioMember } from '$lib/types';

	let { id, role }: { id: number; role: 'host' | 'manager' | 'curator' } = $props();
	// svelte-ignore state_referenced_locally
	const list = new Paged<StudioMember>(`/studios/${id}/members`, { role }, 40);
</script>

<PagedList {list} layout="users" what="{role}s" empty="None that we know of." key={(m) => m.user.id}>
	{#snippet item(m)}<UserCard user={m.user} />{/snippet}
</PagedList>
