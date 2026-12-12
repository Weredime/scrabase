<script lang="ts">
	import RemixList from './RemixList.svelte';

	let { id, total }: { id: number; total: number | null } = $props();
	let depth = $state<'all' | '1'>('all');
</script>

<div class="seg bar" role="group" aria-label="Remix depth">
	<button type="button" aria-pressed={depth === 'all'} onclick={() => (depth = 'all')}>Whole tree</button>
	<button type="button" aria-pressed={depth === '1'} onclick={() => (depth = '1')}>Direct remixes</button>
</div>

{#key depth}
	<RemixList {id} {total} {depth} onDirect={() => (depth = '1')} />
{/key}

<style>
	.bar {
		margin-bottom: 14px;
	}
</style>
