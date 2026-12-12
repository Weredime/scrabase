<script lang="ts">
	let {
		page,
		hasMore,
		total,
		href
	}: { page: number; hasMore: boolean; total?: number | null; href: (p: number) => string } = $props();

	const last = $derived(total ? Math.max(1, total) : hasMore ? page + 1 : page);
	const pages = $derived.by(() => {
		const set = new Set<number>([1, last, page, page - 1, page + 1, page - 2, page + 2]);
		const list = [...set].filter((p) => p >= 1 && p <= last).sort((a, b) => a - b);
		const out: (number | '…')[] = [];
		list.forEach((p, i) => {
			if (i && p - list[i - 1] > 1) out.push('…');
			out.push(p);
		});
		return out;
	});
</script>

{#if last > 1}
	<nav class="pager" aria-label="Pages">
		{#if page > 1}<a class="btn ghost small" href={href(page - 1)} rel="prev">← Previous</a>{/if}
		<span class="nums">
			{#each pages as p, i (i)}
				{#if p === '…'}<span class="muted">…</span>{:else}<a
						class="pg"
						href={href(p)}
						aria-current={p === page ? 'page' : undefined}
						aria-label="Page {p}">{p}</a
					>{/if}
			{/each}
		</span>
		{#if page < last}<a class="btn ghost small" href={href(page + 1)} rel="next">Next →</a>{/if}
	</nav>
{/if}

<style>
	.pager {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		flex-wrap: wrap;
		margin: 14px 0;
	}
	.nums {
		display: flex;
		gap: 4px;
		align-items: center;
		flex-wrap: wrap;
	}
	.pg {
		min-width: 30px;
		height: 30px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		border-radius: 999px;
		font-weight: 700;
		font-size: 0.85rem;
		font-variant-numeric: tabular-nums;
		padding: 0 6px;
	}
	.pg:hover {
		background: var(--surface-3);
		text-decoration: none;
	}
	.pg[aria-current='page'] {
		background: var(--brand);
		color: var(--on-brand);
	}
</style>
