<script lang="ts">
	import PagedList from '$components/PagedList.svelte';
	import StudioCard from '$components/StudioCard.svelte';
	import { Paged, type Params } from '$lib/resource.svelte';
	import type { Studio } from '$lib/types';

	let { path, params = {}, empty = 'No studios archived for this.' }: { path: string; params?: Params; empty?: string } =
		$props();
	// svelte-ignore state_referenced_locally
	const list = new Paged<Studio>(path, params, 24);
</script>

<PagedList {list} layout="studios" what="studios" {empty} key={(s) => s.id}>
	{#snippet item(s)}<StudioCard studio={s} />{/snippet}
</PagedList>
