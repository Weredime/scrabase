<script lang="ts">
	import { ago, dateTime } from '$lib/format';
	import type { Meta } from '$lib/types';
	let { meta, showScraped = false }: { meta: Meta | null | undefined; showScraped?: boolean } = $props();
</script>

{#if meta}
	{#if meta.deleted}
		<span class="badge warn" title="Deleted from Scratch. This is the last version we saw.">
			Deleted on Scratch
		</span>
	{/if}
	{#if !meta.last_scraped}
		<span class="badge neutral" title="We haven't archived this yet.">
			Not archived yet
		</span>
	{:else if showScraped}
		<span class="muted small" title={dateTime(meta.last_scraped)}>Archived {ago(meta.last_scraped)}</span>
	{/if}
{/if}
