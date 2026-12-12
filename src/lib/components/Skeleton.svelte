<script lang="ts">
	let { kind = 'lines', count = 4 }: { kind?: 'lines' | 'grid' | 'studios' | 'users' | 'chart'; count?: number } =
		$props();
</script>

<div class="skel" aria-busy="true" aria-label="Loading">
	{#if kind === 'lines'}
		{#each { length: count } as _, i (i)}
			<div class="sk line" style:width="{90 - ((i * 17) % 35)}%"></div>
		{/each}
	{:else if kind === 'chart'}
		<div class="sk" style:height="200px"></div>
	{:else}
		<div class="grid" class:studios={kind === 'studios'} class:users={kind === 'users'}>
			{#each { length: count } as _, i (i)}
				<div>
					<div class="sk thumb" class:sq={kind === 'users'} class:wide={kind === 'studios'}></div>
					<div class="sk line" style:width="80%"></div>
					<div class="sk line" style:width="50%"></div>
				</div>
			{/each}
		</div>
	{/if}
</div>

<style>
	.line {
		height: 12px;
		margin: 9px 0;
	}
	.thumb {
		aspect-ratio: 4 / 3;
		border-radius: 8px;
	}
	.thumb.wide {
		aspect-ratio: 17 / 10;
	}
	.thumb.sq {
		aspect-ratio: 1;
		width: 72px;
		margin: 0 auto;
	}
</style>
