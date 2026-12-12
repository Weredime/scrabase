<script lang="ts">
	import { compact } from '$lib/format';
	import { projectHref } from '$lib/links';
	import type { Project } from '$lib/types';
	import UserLink from './UserLink.svelte';

	let { project, note }: { project: Project; note?: string } = $props();
	const title = $derived(project.title ?? `Project #${project.id}`);
</script>

<article class="card">
	<a class="thumb" href={projectHref(project.id)} tabindex="-1" aria-hidden="true">
		<img src={project.image_url} alt="" loading="lazy" referrerpolicy="no-referrer" />
		{#if project._meta.deleted}<span class="badge warn flag">Deleted</span>{/if}
	</a>
	<h3 class="title"><a href={projectHref(project.id)}>{title}</a></h3>
	<p class="by">
		{#if project.author}<UserLink user={project.author} />{:else if !project._meta.last_scraped}<span
				class="muted">Not archived yet</span
			>{/if}
	</p>
	{#if project.stats?.views != null || note}
		<p class="meta muted">
			{#if note}{note}{:else}{compact(project.stats.views)} {project.stats.views === 1 ? 'view' : 'views'} · {compact(project.stats.loves)} {project.stats.loves === 1 ? 'love' : 'loves'}{/if}
		</p>
	{/if}
</article>

<style>
	.card {
		min-width: 0;
	}
	.thumb {
		display: block;
		position: relative;
		aspect-ratio: 4 / 3;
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
	.by,
	.meta {
		font-size: 0.8rem;
		margin: 0;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
</style>
