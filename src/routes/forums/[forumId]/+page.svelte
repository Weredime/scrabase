<script lang="ts">
	import { page } from '$app/state';
	import BadId from '$components/BadId.svelte';
	import ForumView from '$components/forum/ForumView.svelte';

	const id = $derived(page.params.forumId ?? '');
	const pg = $derived(Math.max(1, parseInt(page.url.searchParams.get('page') ?? '1') || 1));
</script>

{#if /^\d+$/.test(id)}
	{#key id}<ForumView id={Number(id)} page={pg} />{/key}
{:else}
	<BadId what="forum" />
{/if}
