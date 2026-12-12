<script lang="ts">
	// One remix listing: the whole tree (depth=all) as a flat, offset-paginated list, rebuilt
	// into an indented tree from remix_parent_id + depth. Big trees can take the
	// server a while; if it times out, offer direct remixes only.
	import ErrorState from '$components/ErrorState.svelte';
	import Skeleton from '$components/Skeleton.svelte';
	import UserLink from '$components/UserLink.svelte';
	import { ApiError } from '$lib/api';
	import { compact, date, num } from '$lib/format';
	import { projectHref } from '$lib/links';
	import { Paged } from '$lib/resource.svelte';
	import type { Remix } from '$lib/types';

	let {
		id,
		total,
		depth,
		onDirect
	}: { id: number; total: number | null; depth: 'all' | '1'; onDirect: () => void } = $props();

	// svelte-ignore state_referenced_locally
	const list = new Paged<Remix>(`/projects/${id}/remixes`, { depth }, 100, 60_000);
	const timedOut = $derived(list.error instanceof ApiError && list.error.code === 'timeout');

	type Row = { r: Remix; level: number; orphan: boolean };
	const rows = $derived.by(() => {
		const items = list.items;
		const byParent = new Map<number, Remix[]>();
		const ids = new Set(items.map((r) => r.id));
		for (const r of items) {
			const k = r.remix_parent_id ?? id;
			if (!byParent.has(k)) byParent.set(k, []);
			byParent.get(k)!.push(r);
		}
		const out: Row[] = [];
		const seen = new Set<number>();
		const walk = (parent: number, level: number, orphan: boolean) => {
			for (const r of byParent.get(parent) ?? []) {
				if (seen.has(r.id)) continue;
				seen.add(r.id);
				out.push({ r, level, orphan });
				walk(r.id, level + 1, false);
			}
		};
		walk(id, 0, false);
		// Remixes whose parent isn't loaded yet (a later page): show at their depth.
		for (const r of items) {
			if (seen.has(r.id)) continue;
			if (r.remix_parent_id != null && ids.has(r.remix_parent_id)) continue;
			seen.add(r.id);
			out.push({ r, level: Math.max(0, r.depth - 1), orphan: true });
			walk(r.id, r.depth, false);
		}
		return out;
	});
	const maxDepth = $derived(Math.max(0, ...list.items.map((r) => r.depth)));
</script>

{#if list.items.length}
	<p class="muted small count" aria-live="polite">
		{num(list.items.length)} loaded{depth === 'all' && maxDepth > 1 ? `, ${maxDepth} levels deep` : ''}{total
			? ` · Scratch counts ${num(total)} remixes`
			: ''}
	</p>
{/if}

{#if list.items.length === 0 && list.loading}
	<p class="muted small">Loading remixes…</p>
	<Skeleton count={6} />
{:else if list.items.length === 0 && list.error}
	<ErrorState error={list.error} retry={list.retry} what="the remixes" />
	{#if timedOut && depth === 'all'}
		<p class="center"><button class="btn ghost" type="button" onclick={onDirect}>Show direct remixes only</button></p>
	{/if}
{:else if list.items.length === 0}
	<p class="muted center">No remixes archived yet.</p>
{:else}
	<ul class="tree">
		{#each rows as row (row.r.id)}
			<li style:--lvl={Math.min(row.level, 10)} class:deep={row.level > 0}>
				<a class="th" href={projectHref(row.r.id)} tabindex="-1" aria-hidden="true">
					<img src={row.r.image_url} alt="" loading="lazy" referrerpolicy="no-referrer" />
				</a>
				<div class="info">
					<a class="t" href={projectHref(row.r.id)}>{row.r.title ?? `Project #${row.r.id}`}</a>
					<span class="muted small sub">
						{#if row.r.author}<span>by <UserLink user={row.r.author} /></span>{/if}
						<span>{date(row.r.shared_at)}</span>
						{#if row.r.stats.views != null}<span>{compact(row.r.stats.views)} views</span>{/if}
						{#if row.r.depth > 1}<span>level {row.r.depth}</span>{/if}
						{#if row.orphan && row.r.remix_parent_id}<span>remix of <a href={projectHref(row.r.remix_parent_id)}>#{row.r.remix_parent_id}</a></span>{/if}
					</span>
					{#if row.r._meta.deleted}<span class="badge warn">Deleted on Scratch</span>{/if}
				</div>
			</li>
		{/each}
	</ul>
	<div class="more">
		{#if list.error}
			<p class="muted small" role="alert">Couldn't load more: {list.error.message}</p>
			<button class="btn ghost" type="button" onclick={list.retry}>Try again</button>
		{:else if list.hasMore}
			<button class="btn ghost" type="button" onclick={list.loadMore} disabled={list.loading}>
				{list.loading ? 'Loading…' : 'Load more'}
			</button>
		{/if}
	</div>
{/if}

<style>
	.count {
		margin: 0 0 10px;
	}
	.center {
		text-align: center;
	}
	.tree {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.tree li {
		display: flex;
		gap: 10px;
		align-items: center;
		padding: 6px 0 6px calc(var(--lvl) * 22px);
		position: relative;
		border-bottom: 1px solid var(--border);
	}
	.tree li.deep::before {
		content: '';
		position: absolute;
		left: calc(var(--lvl) * 22px - 13px);
		top: 0;
		bottom: 50%;
		width: 9px;
		border-left: 2px solid var(--border-strong);
		border-bottom: 2px solid var(--border-strong);
		border-bottom-left-radius: 6px;
	}
	.th {
		flex: none;
		width: 64px;
		aspect-ratio: 4 / 3;
		border-radius: 6px;
		overflow: hidden;
		background: var(--surface-3);
	}
	.th img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.info {
		min-width: 0;
		display: flex;
		flex-direction: column;
	}
	.sub span + span::before {
		content: ' · ';
	}
	.t {
		font-weight: 700;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.more {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 6px;
		margin-top: 14px;
	}
	@media (max-width: 480px) {
		.tree li {
			padding-left: calc(min(var(--lvl), 5) * 14px);
		}
		.tree li.deep::before {
			left: calc(min(var(--lvl), 5) * 14px - 10px);
			width: 7px;
		}
		.th {
			width: 48px;
		}
	}
</style>
