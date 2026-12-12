<script lang="ts">
	// Where a user ranks on the forums: overall, in their country, and in the
	// forum they post in most. Shows nothing for people with no forum posts.
	import { num } from '$lib/format';
	import { countryBoardHref, leaderboardsHref } from '$lib/links';
	import { get } from '$lib/resource.svelte';
	import type { ForumStats } from '$lib/types';

	let { enc }: { enc: string } = $props();
	// svelte-ignore state_referenced_locally
	const stats = get<ForumStats>(`/users/${enc}/forum-stats`);
	const top = $derived(stats.data?.forums.find((f) => f.forum));
</script>

{#if stats.data && stats.data.total.posts > 0}
	{@const s = stats.data}
	<ul class="ranks" aria-label="Forum ranks">
		<li>
			<a href={leaderboardsHref()}><strong>#{num(s.total.rank)}</strong> in forum posts</a>
		</li>
		{#if s.country}
			<li>
				<a href={countryBoardHref(s.country.country)}
					><strong>#{num(s.country.rank)}</strong> forum poster in {s.country.country}</a
				>
			</li>
		{/if}
		{#if top?.forum}
			<li>
				<a href={leaderboardsHref(top.forum.id)}><strong>#{num(top.rank)}</strong> in {top.forum.name}</a>
			</li>
		{/if}
	</ul>
{/if}

<style>
	.ranks {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		animation: ranks-in 0.4s ease-out both;
	}
	@keyframes ranks-in {
		from {
			opacity: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.ranks {
			animation: none;
		}
	}
	li {
		display: inline-flex;
		align-items: center;
		padding: 7px 16px;
		border-radius: 999px;
		background: var(--c-users-soft);
		border: 2px solid var(--c-users);
		border-bottom-width: 4px;
		font-family: var(--display);
		font-weight: 500;
		font-size: 0.98rem;
		color: var(--ink);
	}
	li a {
		color: inherit;
		text-decoration: none;
	}
	li:has(a):hover {
		border-color: var(--brand);
	}
	strong {
		color: var(--c-users);
		font-weight: 700;
		margin-right: 3px;
	}
</style>
