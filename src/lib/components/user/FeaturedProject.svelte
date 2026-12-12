<script lang="ts">
	import { projectHref } from '$lib/links';
	import { get } from '$lib/resource.svelte';
	import type { Project } from '$lib/types';
	import UserLink from '$components/UserLink.svelte';

	let { fp }: { fp: { id: number; title: string | null; label: string | null } } = $props();
	// svelte-ignore state_referenced_locally
	const p = get<Project>(`/projects/${fp.id}`);
	const title = $derived(p.data?.title ?? fp.title ?? `Project #${fp.id}`);
</script>

<section class="box">
	<div class="box-head"><h2>{fp.label || 'Featured project'}</h2></div>
	<div class="box-body">
		<a class="thumb" href={projectHref(fp.id)} tabindex="-1" aria-hidden="true">
			{#if p.data}<img src={p.data.image_url} alt="" referrerpolicy="no-referrer" />{:else}<span class="sk fill"></span>{/if}
		</a>
		<h3 class="t"><a href={projectHref(fp.id)}>{title}</a></h3>
		{#if p.data?.author}<p class="muted small">by <UserLink user={p.data.author} /></p>{/if}
	</div>
</section>

<style>
	.thumb {
		display: block;
		aspect-ratio: 4 / 3;
		border-radius: 8px;
		overflow: hidden;
		background: var(--surface-3);
		border: 1px solid var(--border);
	}
	.thumb img,
	.fill {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.t {
		margin: 10px 0 2px;
		font-size: 1.05rem;
	}
	p {
		margin: 0;
	}
</style>
