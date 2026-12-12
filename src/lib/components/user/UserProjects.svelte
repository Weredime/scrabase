<script lang="ts">
	import PagedList from '$components/PagedList.svelte';
	import ProjectCard from '$components/ProjectCard.svelte';
	import { Paged } from '$lib/resource.svelte';
	import type { Project } from '$lib/types';

	let { path, what, empty }: { path: string; what: string; empty: string } = $props();
	// svelte-ignore state_referenced_locally
	const list = new Paged<Project>(path, {}, 24);
</script>

<PagedList {list} layout="grid" {what} {empty} key={(p) => p.id}>
	{#snippet item(p)}<ProjectCard project={p} />{/snippet}
</PagedList>
