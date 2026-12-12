<script lang="ts">
	import Comments from '$components/Comments.svelte';
	import ErrorState from '$components/ErrorState.svelte';
	import History from '$components/History.svelte';
	import MetaBadges from '$components/MetaBadges.svelte';
	import RichText from '$components/RichText.svelte';
	import Skeleton from '$components/Skeleton.svelte';
	import Tabs from '$components/Tabs.svelte';
	import UserLink from '$components/UserLink.svelte';
	import UserFollows from '$components/user/UserFollows.svelte';
	import { date, num } from '$lib/format';
	import { scratchStudio, studioHref } from '$lib/links';
	import { get } from '$lib/resource.svelte';
	import type { Studio } from '$lib/types';
	import StudioMembers from './StudioMembers.svelte';
	import StudioProjects from './StudioProjects.svelte';

	let { id, tab }: { id: number; tab: string } = $props();
	// svelte-ignore state_referenced_locally
	const s = get<Studio>(`/studios/${id}`);
	const TABS = $derived([
		{ id: 'projects', label: 'Projects', count: s.data?.stats.projects },
		{ id: 'members', label: 'Curators' },
		{ id: 'followers', label: 'Followers', count: s.data?.stats.followers },
		{ id: 'comments', label: 'Comments', count: s.data?.stats.comments },
		{ id: 'history', label: 'History' }
	]);
	const current = $derived(TABS.some((t) => t.id === tab) ? tab : 'projects');
	const title = $derived(s.data?.title ?? `Studio #${id}`);
</script>

<svelte:head><title>{title} · Scrabase</title></svelte:head>

{#if s.loading && !s.data}
	<div class="box" data-cat="studios"><div class="box-body"><Skeleton count={4} /></div></div>
{:else if s.error}
	<section class="box" data-cat="studios"><div class="box-body">
		<ErrorState error={s.error} retry={s.retry} what={`studio #${id}`}>
			{#snippet notFound()}
				<p class="muted">It may not be archived yet.</p>
				<a class="btn ghost" href={scratchStudio(id)} target="_blank" rel="noopener noreferrer">Look on scratch.mit.edu</a>
			{/snippet}
		</ErrorState>
	</div></section>
{:else if s.data}
	{@const st = s.data}
	<section class="box" data-cat="studios">
		<div class="box-body head">
			<div class="img"><img src={st.image_url} alt="Studio thumbnail for {title}" referrerpolicy="no-referrer" /></div>
			<div class="txt">
				<h1>{title} <MetaBadges meta={st._meta} /></h1>
				<p class="metarow">
					{#if st.host}<span>Hosted by <UserLink user={st.host} /></span>{/if}
					{#if st.created_at}<span>Created {date(st.created_at)}</span>{/if}
					{#if st.modified_at}<span>Updated {date(st.modified_at)}</span>{/if}
					{#if st.open_to_all}<span class="badge neutral">Anyone can add projects</span>{/if}
					<a href={scratchStudio(st.id)} target="_blank" rel="noopener noreferrer">View on Scratch ↗</a>
				</p>
				{#if st._meta.last_scraped}
					<ul class="nums">
						<li><strong>{num(st.stats.projects)}</strong> projects</li>
						<li><strong>{num(st.stats.followers)}</strong> followers</li>
						<li><strong>{num(st.stats.managers)}</strong> managers</li>
						<li><strong>{num(st.stats.comments)}</strong> comments</li>
					</ul>
				{/if}
			</div>
		</div>
		<div class="box-body desc">
			{#if !st._meta.last_scraped}
				<p class="muted">We haven't archived this studio's details yet.</p>
			{:else if st.description}
				<RichText text={st.description} clamp={500} />
			{:else}
				<p class="muted">No description.</p>
			{/if}
		</div>
	</section>

	<Tabs label="Studio sections" tabs={TABS} {current} href={(t) => studioHref(id, t)} />
	<section class="box" data-cat="studios" aria-label={TABS.find((t) => t.id === current)?.label}>
		<div class="box-body">
			{#key current}
				{#if current === 'projects'}
					<StudioProjects {id} />
				{:else if current === 'members'}
					<StudioMembers {id} />
				{:else if current === 'followers'}
					<UserFollows path={`/studios/${id}/followers`} what="followers" empty="No followers archived yet." />
				{:else if current === 'comments'}
					<Comments path={`/studios/${id}/comments`} />
				{:else}
					<History path={`/studios/${id}/history`} what="this studio's history" />
				{/if}
			{/key}
		</div>
	</section>
{/if}

<style>
	.head {
		display: flex;
		gap: 20px;
		align-items: flex-start;
	}
	.img {
		flex: none;
		width: 220px;
		aspect-ratio: 17 / 10;
		border-radius: 8px;
		overflow: hidden;
		background: var(--surface-3);
		border: 1px solid var(--border);
	}
	.img img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.txt {
		min-width: 0;
	}
	h1 {
		font-size: 1.7rem;
		margin-bottom: 6px;
	}
	.metarow {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 16px;
		color: var(--ink-2);
		font-size: 0.9rem;
		margin: 0 0 8px;
	}
	.nums {
		list-style: none;
		display: flex;
		flex-wrap: wrap;
		gap: 4px 18px;
		padding: 0;
		margin: 0;
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.nums strong {
		color: var(--ink);
	}
	.desc {
		border-top: 1px solid var(--border);
	}
	@media (max-width: 600px) {
		.head {
			flex-direction: column;
		}
		.img {
			width: 100%;
			max-width: 340px;
		}
	}
</style>
