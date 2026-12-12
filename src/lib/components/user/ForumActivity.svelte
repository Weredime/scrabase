<script lang="ts">
	import StickyPin from '$components/forum/StickyPin.svelte';
	import CountUp from '$components/CountUp.svelte';
	import ErrorState from '$components/ErrorState.svelte';
	import MagnitudeBar from '$components/MagnitudeBar.svelte';
	import PagedList from '$components/PagedList.svelte';
	import Skeleton from '$components/Skeleton.svelte';
	import { ago, date, dateTime, num } from '$lib/format';
	import { forumHref, leaderboardsHref, postHref, topicHref } from '$lib/links';
	import { get, Paged } from '$lib/resource.svelte';
	import type { ForumStats, Post, Topic } from '$lib/types';
	import ForumHistoryChart from './ForumHistoryChart.svelte';

	let { enc, username }: { enc: string; username: string } = $props();
	// svelte-ignore state_referenced_locally
	const stats = get<ForumStats>(`/users/${enc}/forum-stats`);
	// svelte-ignore state_referenced_locally
	const posts = new Paged<Post>(`/users/${enc}/forum-posts`, {}, 10);
	// svelte-ignore state_referenced_locally
	const topics = new Paged<Topic>(`/users/${enc}/forum-topics`, {}, 10);
	let sub = $state<'posts' | 'topics'>('posts');

	const snippet = (t: string | null) => {
		const s = (t ?? '').replace(/\s+/g, ' ').trim();
		return s.length > 220 ? s.slice(0, 217) + '…' : s;
	};
</script>

{#if stats.loading && !stats.data}
	<Skeleton count={5} />
{:else if stats.error}
	<ErrorState error={stats.error} retry={stats.retry} what="forum stats" />
{:else if stats.data}
	{@const s = stats.data}
	{#if s.total.posts === 0}
		<p class="muted">We haven't archived any forum posts by {username}.</p>
	{:else}
		<div class="summary">
			<div class="fig"><span class="label">Forum posts</span><span class="v"><CountUp value={s.total.posts} duration={900} /></span></div>
			<div class="fig">
				<span class="label">Rank, all forums</span><span class="v">#<CountUp value={s.total.rank} duration={900} /></span>
			</div>
			<div class="fig">
				<span class="label">First post</span>
				<span class="v sm">{#if s.first_post.posted_at}<a href={postHref(s.first_post.id)}>{date(s.first_post.posted_at)}</a>{:else}–{/if}</span>
			</div>
			<div class="fig">
				<span class="label">Latest post</span>
				<span class="v sm">{#if s.last_post.posted_at}<a href={postHref(s.last_post.id)}>{date(s.last_post.posted_at)}</a>{:else}–{/if}</span>
			</div>
		</div>

		<ForumHistoryChart {enc} forums={s.forums} firstPost={s.first_post.posted_at} />

		<h3 class="sec">Posts by forum</h3>
		<div class="table-wrap">
			<table class="data">
				<thead>
					<tr>
						<th scope="col">Forum</th>
						<th scope="col" class="r">Posts</th>
						<th scope="col" class="barcol"><span class="visually-hidden">Share of their posts</span></th>
						<th scope="col" class="r">Rank</th>
					</tr>
				</thead>
				<tbody>
					{#each s.forums as f, i (f.forum?.id)}
						<tr class="in" style:animation-delay="{i * 40}ms">
							<td>{#if f.forum}<a href={forumHref(f.forum.id)}>{f.forum.name}</a>{:else}Unknown forum{/if}</td>
							<td class="r"><CountUp value={f.posts} delay={i * 40} /></td>
							<td class="barcol"><MagnitudeBar value={f.posts} max={s.forums[0]?.posts ?? 1} delay={i * 40} /></td>
							<td class="r">
								{#if f.forum}<a href={leaderboardsHref(f.forum.id)} title="See the {f.forum.name} leaderboard"
										>#{num(f.rank)}</a
									>{:else}#{num(f.rank)}{/if}
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		{#if s.computed_at}<p class="muted small">Counts as of {dateTime(s.computed_at)}.</p>{/if}
	{/if}
{/if}

<h3 class="sec">Recent forum activity</h3>
<div class="seg" role="group" aria-label="Show">
	<button type="button" aria-pressed={sub === 'posts'} onclick={() => (sub = 'posts')}>Posts</button>
	<button type="button" aria-pressed={sub === 'topics'} onclick={() => (sub = 'topics')}>Topics started</button>
</div>
<div class="recent">
	{#if sub === 'posts'}
		<PagedList list={posts} what="forum posts" empty="No forum posts archived." key={(p) => p.id}>
			{#snippet item(p)}
				<p class="rhead">
					<a href={postHref(p.id)}><strong>Post #{p.position ?? '?'}</strong></a>
					{#if p.topic_id}<span class="muted small">in <a href={topicHref(p.topic_id)}>topic {p.topic_id}</a></span>{/if}
					<time class="muted small" datetime={p.posted_at} title={dateTime(p.posted_at)}>{ago(p.posted_at)}</time>
				</p>
				<p class="snip">{snippet(p.content_text)}</p>
			{/snippet}
		</PagedList>
	{:else}
		<PagedList list={topics} what="topics" empty="No topics started that we know of." key={(t) => t.id}>
			{#snippet item(t)}
				<p class="rhead">
					<a href={topicHref(t.id)}><strong>{t.title ?? `Topic #${t.id}`}</strong></a>
					{#if t.sticky}<StickyPin />{/if}
					{#if t.closed}<span class="badge neutral">Closed</span>{/if}
				</p>
				<p class="muted small">
					{num(t.reply_count)} replies · {num(t.view_count)} views · last post {ago(t.last_post_at)}
				</p>
			{/snippet}
		</PagedList>
	{/if}
</div>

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
	.fig {
		animation: row-in 0.5s cubic-bezier(0.22, 1, 0.36, 1) both;
	}
	.fig:nth-child(2) {
		animation-delay: 60ms;
	}
	.fig:nth-child(3) {
		animation-delay: 120ms;
	}
	.fig:nth-child(4) {
		animation-delay: 180ms;
	}
	@media (prefers-reduced-motion: reduce) {
		.in,
		.fig {
			animation: none;
		}
	}
	.summary {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 16px;
		margin-bottom: 32px;
	}
	.fig {
		display: flex;
		flex-direction: column;
		gap: 2px;
		background: var(--surface-3);
		border-radius: var(--radius-sm);
		padding: 16px 18px;
		min-width: 0;
	}
	.label {
		font-size: 0.8rem;
		font-weight: 700;
		color: var(--ink-2);
	}
	.v {
		font-size: 1.45rem;
		font-weight: 700;
	}
	.v.sm {
		font-size: 1.05rem;
		padding-top: 4px;
	}
	.sec {
		margin: 26px 0 10px;
	}
	.barcol {
		width: 34%;
	}
	.recent {
		margin-top: 14px;
	}
	.rhead {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 10px;
		align-items: baseline;
		margin: 0 0 2px;
	}
	.snip {
		margin: 0;
		color: var(--ink-2);
		font-size: 0.9rem;
		overflow-wrap: anywhere;
	}
	@media (max-width: 640px) {
		.summary {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (max-width: 440px) {
		.barcol {
			display: none;
		}
	}
</style>
