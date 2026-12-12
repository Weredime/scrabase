<script lang="ts">
	import { page } from '$app/state';
	import BadId from '$components/BadId.svelte';
	import PostView from '$components/forum/PostView.svelte';

	const id = $derived(page.params.postId ?? '');
</script>

{#if /^\d+$/.test(id)}
	{#key id}<PostView id={Number(id)} />{/key}
{:else}
	<BadId what="post" />
{/if}
