<script lang="ts">
	let { items }: { items: { href?: string; label: string }[] } = $props();
</script>

<nav aria-label="Breadcrumb" class="crumbs">
	<ol>
		{#each items as it, i (i)}
			<li>
				{#if it.href && i < items.length - 1}<a href={it.href}>{it.label}</a>{:else}<span aria-current="page">{it.label}</span>{/if}
			</li>
		{/each}
	</ol>
</nav>

<style>
	ol {
		list-style: none;
		display: flex;
		flex-wrap: wrap;
		gap: 4px;
		padding: 0;
		margin: 0 0 10px;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	li {
		min-width: 0;
		overflow-wrap: anywhere;
	}
	li + li::before {
		content: '›';
		margin-right: 6px;
		color: var(--muted);
	}
</style>
