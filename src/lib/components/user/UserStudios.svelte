<script lang="ts">
	import StudioList from '$components/StudioList.svelte';

	let { enc }: { enc: string } = $props();
	const RELS = ['member', 'host', 'manager', 'curator', 'follower'] as const;
	const LABEL: Record<(typeof RELS)[number], string> = {
		member: 'All',
		host: 'Host',
		manager: 'Manager',
		curator: 'Curator',
		follower: 'Following'
	};
	let rel = $state<(typeof RELS)[number]>('member');
</script>

<div class="seg rels" role="group" aria-label="Relation to the studio">
	{#each RELS as r (r)}
		<button type="button" aria-pressed={rel === r} onclick={() => (rel = r)}>{LABEL[r]}</button>
	{/each}
</div>
{#key rel}
	<StudioList path={`/users/${enc}/studios`} params={{ relation: rel }} />
{/key}

<style>
	.rels {
		margin-bottom: 16px;
		flex-wrap: wrap;
		border-radius: 18px;
	}
</style>
