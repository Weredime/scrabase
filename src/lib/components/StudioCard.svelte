<script lang="ts">
	import { compact } from '$lib/format';
	import { studioHref } from '$lib/links';
	import type { Studio } from '$lib/types';

	let { studio }: { studio: Studio } = $props();
	const title = $derived(studio.title ?? `Studio #${studio.id}`);
</script>

<article class="card">
	<a class="thumb" href={studioHref(studio.id)} tabindex="-1" aria-hidden="true">
		<img src={studio.image_url} alt="" loading="lazy" referrerpolicy="no-referrer" />
		{#if studio._meta.deleted}<span class="badge warn flag">Deleted</span>{/if}
	</a>
	<h3 class="title"><a href={studioHref(studio.id)}>{title}</a></h3>
	<p class="meta muted">
		{#if !studio._meta.last_scraped}Not archived yet{:else}{compact(studio.stats.projects)} projects · {compact(
				studio.stats.followers
			)} followers{/if}
	</p>
</article>

<style>
	.card {
		min-width: 0;
	}
	.thumb {
		display: block;
		position: relative;
		aspect-ratio: 17 / 10;
		border-radius: 8px;
		overflow: hidden;
		background: var(--surface-3);
		border: 1px solid var(--border);
	}
	.thumb img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.flag {
		position: absolute;
		left: 6px;
		top: 6px;
	}
	.title {
		font-size: 0.9rem;
		margin: 7px 0 1px;
		line-height: 1.3;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}
	.title a {
		color: var(--ink);
	}
	.meta {
		font-size: 0.8rem;
		margin: 0;
	}
</style>
