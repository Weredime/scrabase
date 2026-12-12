<script lang="ts">
	import { page } from '$app/state';
	import BadId from '$components/BadId.svelte';
	import StudioView from '$components/studio/StudioView.svelte';

	const id = $derived(page.params.id ?? '');
	const tab = $derived(page.url.searchParams.get('tab') ?? 'projects');
</script>

{#if /^\d+$/.test(id)}
	{#key id}<StudioView id={Number(id)} {tab} />{/key}
{:else}
	<BadId what="studio" />
{/if}
