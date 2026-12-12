<script lang="ts">
	import { page } from '$app/state';
	import ErrorState from '$components/ErrorState.svelte';
	import LatestFeed from '$components/latest/LatestFeed.svelte';
	import Skeleton from '$components/Skeleton.svelte';
	import Tabs from '$components/Tabs.svelte';
	import { num } from '$lib/format';
	import { forumHref, forumSearchHref, forumsHref, leaderboardsHref } from '$lib/links';
	import { get } from '$lib/resource.svelte';
	import type { Category, Page } from '$lib/types';

	const TABS = [
		{ id: 'forums', label: 'All forums' },
		{ id: 'posts', label: 'New posts' },
		{ id: 'topics', label: 'New topics' }
	];
	const tab = $derived(TABS.find((t) => t.id === page.url.searchParams.get('tab'))?.id ?? 'forums');
	const cats = get<Page<Category>>('/forums', { limit: 100 });
</script>

<svelte:head><title>{tab === 'forums' ? 'Forums' : `${TABS.find((t) => t.id === tab)?.label} · Forums`} · Scrabase</title></svelte:head>

<header class="section-hero" data-cat="forums">
	<h1>Forums</h1>
</header>

<form class="fsearch" role="search" method="get" action={forumSearchHref()}>
	<label class="visually-hidden" for="forums-q">Search the forums</label>
	<input id="forums-q" name="q" type="search" placeholder="Search forum posts" required maxlength="200" autocomplete="off" />
	<button class="btn" type="submit">Search</button>
</form>

<Tabs label="Forums" tabs={TABS} current={tab} href={(id) => forumsHref(id === 'forums' ? undefined : id)} />

{#if tab !== 'forums'}
	<section class="box" data-cat="forums" aria-label={tab === 'posts' ? 'New posts' : 'New topics'}>
		<div class="box-body">
			{#key tab}<LatestFeed kind={tab === 'posts' ? 'forum-posts' : 'forum-topics'} />{/key}
		</div>
	</section>
{:else if cats.loading && !cats.data}
	<div class="box" data-cat="forums"><div class="box-body"><Skeleton count={8} /></div></div>
{:else if cats.error}
	<div class="box" data-cat="forums"><div class="box-body"><ErrorState error={cats.error} retry={cats.retry} what="the forums" /></div></div>
{:else if cats.data}
	{#each cats.data.data as c (c.id)}
		<section class="box" data-cat="forums">
			<div class="box-head"><h2>{c.name ?? `Category ${c.id}`}</h2></div>
			<div class="table-wrap">
				<table class="data forums">
					<thead>
						<tr>
							<th scope="col">Forum</th>
							<th scope="col" class="r">Topics</th>
							<th scope="col" class="r">Posts</th>
							<th scope="col" class="r lb"><span class="visually-hidden">Leaderboard</span></th>
						</tr>
					</thead>
					<tbody>
						{#each c.forums as f (f.id)}
							<tr>
								<td>
									<a class="fname" href={forumHref(f.id)}>{f.name ?? `Forum ${f.id}`}</a>
									{#if f.description}<span class="desc muted">{f.description}</span>{/if}
								</td>
								<td class="r">{num(f.topic_count)}</td>
								<td class="r">{num(f.post_count)}</td>
								<td class="r lb"><a class="small" href={leaderboardsHref(f.id)}>Top posters</a></td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</section>
	{/each}
{/if}

<style>
	.fsearch {
		display: flex;
		gap: 8px;
		margin-bottom: 18px;
		max-width: 640px;
	}
	.fsearch input {
		flex: 1;
		min-width: 0;
		font: inherit;
		padding: 7px 16px;
		border-radius: 999px;
		border: 2px solid var(--border);
		border-bottom-width: 4px;
		background: var(--surface);
		color: var(--ink);
		min-height: 40px;
	}
	.forums {
		table-layout: fixed;
	}
	.forums th:nth-child(2),
	.forums th:nth-child(3) {
		width: 96px;
	}
	.forums th.lb {
		width: 120px;
	}
	.forums td:first-child,
	.forums th:first-child {
		padding-left: 18px;
	}
	.fname {
		font-weight: 700;
		display: block;
	}
	.desc {
		font-size: 0.82rem;
		display: block;
	}
	.lb {
		white-space: nowrap;
		padding-right: 18px;
	}
	@media (max-width: 560px) {
		.lb,
		.forums th.lb {
			display: none;
		}
		.forums th:nth-child(2),
		.forums th:nth-child(3) {
			width: 78px;
		}
		.forums td:first-child {
			padding-left: 12px;
		}
	}
</style>
