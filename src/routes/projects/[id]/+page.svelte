<script lang="ts">
	import { page } from '$app/state';
	import ProjectView from '$components/project/ProjectView.svelte';
	import BadId from '$components/BadId.svelte';

	const id = $derived(page.params.id ?? '');
	const tab = $derived(page.url.searchParams.get('tab') ?? 'remixes');
</script>

{#if /^\d+$/.test(id)}
	{#key id}<ProjectView id={Number(id)} {tab} />{/key}
{:else}
	<BadId what="project" />
{/if}
