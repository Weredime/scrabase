<script lang="ts">
	import PagedList from '$components/PagedList.svelte';
	import ProjectCard from '$components/ProjectCard.svelte';
	import { Paged } from '$lib/resource.svelte';
	import type { StudioProject } from '$lib/types';

	let { id }: { id: number } = $props();
	// svelte-ignore state_referenced_locally
	const list = new Paged<StudioProject>(`/studios/${id}/projects`, {}, 24);
</script>

<PagedList {list} layout="grid" what="projects" empty="No projects archived in this studio yet." key={(sp) => sp.project.id}>
	{#snippet item(sp)}
		<ProjectCard
			project={sp.project}
			note={sp.added_by?.username ? `added by ${sp.added_by.username}` : undefined}
		/>
	{/snippet}
</PagedList>
