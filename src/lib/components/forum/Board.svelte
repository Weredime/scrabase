<script lang="ts">
	import Avatar from '$components/Avatar.svelte';
	import CountUp from '$components/CountUp.svelte';
	import ErrorState from '$components/ErrorState.svelte';
	import MagnitudeBar from '$components/MagnitudeBar.svelte';
	import Skeleton from '$components/Skeleton.svelte';
	import { avatarOf } from '$lib/format';
	import { projectHref, studioHref, userHref } from '$lib/links';
	import { Paged } from '$lib/resource.svelte';
	import type { BoardEntry, LeaderboardEntry } from '$lib/types';

	// A ranked list of users: forum posts (`/forums/leaderboard`, live) or a
	// daily board (`/leaderboards/{key}`). `tab` is the profile tab names link to.
	let { path, params = {}, unit = 'Posts', tab, empty = 'Nobody on this board yet.' }: {
		path: string;
		params?: Record<string, string>;
		unit?: string;
		tab?: string;
		empty?: string;
	} = $props();
	// svelte-ignore state_referenced_locally
	const list = new Paged<LeaderboardEntry | BoardEntry>(path, params, 50);
	const value = (e: LeaderboardEntry | BoardEntry) => ('posts' in e ? e.posts : e.value);
	const rowKey = (e: LeaderboardEntry | BoardEntry) =>
		e.rank + ':' + (e.user?.id ?? ('project' in e && e.project?.id) ?? ('studio' in e && e.studio?.id));
	const thing = (e: LeaderboardEntry | BoardEntry) =>
		'project' in e && e.project
			? { href: projectHref(e.project.id), title: e.project.title ?? `Project ${e.project.id}`, by: e.project.author,
				img: `https://cdn2.scratch.mit.edu/get_image/project/${e.project.id}_144x108.png` }
			: 'studio' in e && e.studio
				? { href: studioHref(e.studio.id), title: e.studio.title ?? `Studio ${e.studio.id}`, by: e.studio.host,
					img: `https://cdn2.scratch.mit.edu/get_image/gallery/${e.studio.id}_170x100.png` }
				: null;
	const max = $derived(list.items[0] ? value(list.items[0]) : 1);
	// Rows ripple in down the page; each "show the next 50" batch starts again at its top.
	const stagger = (i: number) => (i % 50) * 24;
</script>

{#if list.items.length === 0 && list.loading}
	<div class="box-body"><Skeleton count={10} /></div>
{:else if list.items.length === 0 && list.error}
	<div class="box-body"><ErrorState error={list.error} retry={list.retry} what="the leaderboard" /></div>
{:else if list.items.length === 0}
	<div class="box-body"><p class="muted">{empty}</p></div>
{:else}
	<div class="table-wrap">
		<table class="data board">
			<thead>
				<tr>
					<th scope="col" class="r rk">Rank</th>
					<th scope="col">User</th>
					<th scope="col" class="r">{unit}</th>
					<th scope="col" class="barcol"><span class="visually-hidden">Compared with first place</span></th>
				</tr>
			</thead>
			<tbody>
				{#each list.items as e, i (rowKey(e))}
					{@const t = thing(e)}
					<tr class="in" style:animation-delay="{stagger(i)}ms">
						<td class="r rk">{e.rank}</td>
						<td>
							{#if t}
								<a class="u thing" href={t.href}>
									<img class="thumb" src={t.img} alt="" loading="lazy" referrerpolicy="no-referrer" />
									<span class="tt"
										><span class="title">{t.title}</span>{#if t.by?.username}<span class="by muted small"
												>by {t.by.username}</span
											>{/if}</span
									>
								</a>
							{:else if e.user?.username}
								<a class="u" href={userHref(e.user.username, tab)}>
									<Avatar src={avatarOf(e.user)} name={e.user.username} size={28} decorative />
									<span>{e.user.username}</span>
								</a>
							{:else}<span class="muted">user #{e.user?.id}</span>{/if}
						</td>
						<td class="r"><CountUp value={value(e)} delay={stagger(i)} /></td>
						<td class="barcol"><MagnitudeBar value={value(e)} {max} delay={stagger(i)} /></td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<div class="more">
		{#if list.error}
			<p class="muted small" role="alert">Couldn't load more: {list.error.message}</p>
			<button class="btn ghost" type="button" onclick={list.retry}>Try again</button>
		{:else if list.hasMore}
			<button class="btn ghost" type="button" onclick={list.loadMore} disabled={list.loading}>
				{list.loading ? 'Loading…' : 'Show the next 50'}
			</button>
		{/if}
		<span class="visually-hidden" aria-live="polite">{list.items.length} ranks shown</span>
	</div>
{/if}

<style>
	.in {
		animation: row-in 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
	}
	/* Opacity only: moving rows inside .table-wrap (a scroll container) would flash a scrollbar. */
	@keyframes row-in {
		from {
			opacity: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.in {
			animation: none;
		}
	}
	.board th:first-child,
	.board td:first-child {
		padding-left: 18px;
	}
	.board th:last-child,
	.board td:last-child {
		padding-right: 18px;
	}
	.rk {
		width: 64px;
		font-weight: 700;
		color: var(--ink-2);
	}
	.u {
		display: inline-flex;
		align-items: center;
		gap: 10px;
		font-weight: 700;
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.barcol {
		width: 40%;
	}
	.more {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 6px;
		padding: 16px;
	}
	@media (max-width: 560px) {
		.rk {
			width: 44px;
		}
		.barcol {
			width: 22%;
		}
		.board th:first-child,
		.board td:first-child {
			padding-left: 10px;
		}
		.board th:last-child,
		.board td:last-child {
			padding-right: 10px;
		}
	}
	.thing {
		gap: 12px;
	}
	.thumb {
		width: 64px;
		height: 48px;
		object-fit: cover;
		border-radius: 8px;
		background: var(--surface-3);
		flex: none;
	}
	.tt {
		display: flex;
		flex-direction: column;
		min-width: 0;
		line-height: 1.3;
	}
	.by {
		font-weight: 500;
	}
</style>
