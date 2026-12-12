<script lang="ts">
	import { page } from '$app/state';
	import BadId from '$components/BadId.svelte';
	import TopicView from '$components/forum/TopicView.svelte';

	const id = $derived(page.params.topicId ?? '');
	const pg = $derived(Math.max(1, parseInt(page.url.searchParams.get('page') ?? '1') || 1));
</script>

{#if /^\d+$/.test(id)}
	{#key id}<TopicView id={Number(id)} page={pg} />{/key}
{:else}
	<BadId what="topic" />
{/if}
