<script lang="ts" generics="T">
	import type { Snippet } from 'svelte';
	import type { Paged } from '$lib/resource.svelte';
	import ErrorState from './ErrorState.svelte';
	import Skeleton from './Skeleton.svelte';

	let {
		list,
		item,
		layout = 'list',
		empty = 'Nothing here yet.',
		what = 'this list',
		key
	}: {
		list: Paged<T>;
		item: Snippet<[T, number]>;
		layout?: 'list' | 'grid' | 'studios' | 'users' | 'plain';
		empty?: string;
		what?: string;
		key: (t: T, i: number) => string | number;
	} = $props();
</script>

{#if list.items.length === 0 && list.loading}
	<Skeleton kind={layout === 'list' || layout === 'plain' ? 'lines' : layout} count={layout === 'list' ? 5 : 8} />
{:else if list.items.length === 0 && list.error}
	<ErrorState error={list.error} retry={list.retry} {what} />
{:else if list.items.length === 0}
	<p class="empty muted">{empty}</p>
{:else}
	{#if layout === 'list'}
		<ul class="rows">
			{#each list.items as it, i (key(it, i))}<li>{@render item(it, i)}</li>{/each}
		</ul>
	{:else if layout === 'plain'}
		{#each list.items as it, i (key(it, i))}{@render item(it, i)}{/each}
	{:else}
		<div class="grid" class:studios={layout === 'studios'} class:users={layout === 'users'}>
			{#each list.items as it, i (key(it, i))}{@render item(it, i)}{/each}
		</div>
	{/if}
	<div class="more">
		{#if list.error}
			<p class="muted small" role="alert">Couldn't load more: {list.error.message}</p>
			<button class="btn ghost" type="button" onclick={list.retry}>Try again</button>
		{:else if list.hasMore}
			<button class="btn ghost" type="button" onclick={list.loadMore} disabled={list.loading}>
				{list.loading ? 'Loading…' : 'Load more'}
			</button>
		{/if}
		<span class="visually-hidden" aria-live="polite">{list.loading ? 'Loading more' : `${list.items.length} shown`}</span>
	</div>
{/if}

<style>
	.rows {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.rows > li {
		border-bottom: 1px solid var(--border);
		padding: 12px 0;
	}
	.rows > li:first-child {
		padding-top: 0;
	}
	.rows > li:last-child {
		border-bottom: 0;
	}
	.more {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 6px;
		margin-top: 16px;
	}
	.more:empty {
		display: none;
	}
	.empty {
		text-align: center;
		padding: 20px 0;
		margin: 0;
	}
</style>
