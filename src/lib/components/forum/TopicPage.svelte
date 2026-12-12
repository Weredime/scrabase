<script lang="ts">
	import StickyPin from './StickyPin.svelte';
	import Avatar from '$components/Avatar.svelte';
	import ErrorState from '$components/ErrorState.svelte';
	import Skeleton from '$components/Skeleton.svelte';
	import UserLink from '$components/UserLink.svelte';
	import { ago, avatarOf, dateTime, num } from '$lib/format';
	import { topicHref } from '$lib/links';
	import { get } from '$lib/resource.svelte';
	import type { Page, Topic } from '$lib/types';

	let { id, page, per, hasMore = $bindable(false) }: { id: number; page: number; per: number; hasMore?: boolean } =
		$props();
	// svelte-ignore state_referenced_locally
	const topics = get<Page<Topic>>(`/forums/forum/${id}/topics`, { limit: per, offset: (page - 1) * per });
	$effect(() => {
		if (topics.data) hasMore = topics.data.has_more;
	});
	// The API already returns sticky topics first; keep that order stable.
	const rows = $derived(
		topics.data ? [...topics.data.data].sort((a, b) => Number(!!b.sticky) - Number(!!a.sticky)) : []
	);
	const lastPage = (t: Topic) => Math.max(1, Math.ceil(((t.reply_count ?? 0) + 1) / 20));
</script>

{#if topics.loading && !topics.data}
	<div class="box-body"><Skeleton count={10} /></div>
{:else if topics.error}
	<div class="box-body"><ErrorState error={topics.error} retry={topics.retry} what="the topics" /></div>
{:else if rows.length === 0}
	<div class="box-body"><p class="muted">No topics archived on this page.</p></div>
{:else}
	<div class="table-wrap">
		<table class="data topics">
			<thead>
				<tr>
					<th scope="col">Topic</th>
					<th scope="col" class="r hide-s">Replies</th>
					<th scope="col" class="r hide-s">Views</th>
					<th scope="col" class="r">Last post</th>
				</tr>
			</thead>
			<tbody>
				{#each rows as t (t.id)}
					<tr class="play-avatars" class:sticky={t.sticky}>
						<td>
							<div class="topic">
								<Avatar src={avatarOf(t.author)} name={t.author?.username} size={36} decorative still />
								<div class="tbody">
									<span class="tt">
										{#if t.sticky}<StickyPin />{/if}
										{#if t.closed}<span class="badge neutral">Closed</span>{/if}
										{#if t._meta.deleted}<span class="badge warn">Deleted on Scratch</span>{/if}
										<a href={topicHref(t.id)}>{t.title ?? `Topic #${t.id}`}</a>
									</span>
									<span class="by muted"
										>by <UserLink user={t.author} /><span class="show-s"> · {num(t.reply_count)} replies</span></span
									>
								</div>
							</div>
						</td>
						<td class="r hide-s">{num(t.reply_count)}</td>
						<td class="r hide-s">{num(t.view_count)}</td>
						<td class="r last">
							{#if t.last_post_at}<a href={topicHref(t.id, lastPage(t))} title={dateTime(t.last_post_at)}
									>{ago(t.last_post_at)}</a
								>{:else}–{/if}
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
{/if}

<style>
	.topics td:first-child,
	.topics th:first-child {
		padding-left: 18px;
	}
	.topics td:last-child,
	.topics th:last-child {
		padding-right: 18px;
	}
	tr.sticky {
		background: var(--surface-2);
	}
	.topic {
		display: flex;
		align-items: center;
		gap: 12px;
	}
	.tbody {
		min-width: 0;
	}
	.tt {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 6px;
		align-items: center;
		font-weight: 700;
		overflow-wrap: anywhere;
	}
	.by {
		font-size: 0.8rem;
		display: block;
	}
	.last {
		white-space: nowrap;
		font-size: 0.85rem;
	}
	.show-s {
		display: none;
	}
	@media (max-width: 600px) {
		.hide-s {
			display: none;
		}
		.show-s {
			display: inline;
		}
		.topics td:first-child,
		.topics th:first-child {
			padding-left: 12px;
		}
		.topics td:last-child,
		.topics th:last-child {
			padding-right: 12px;
		}
	}
</style>
