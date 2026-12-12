<script lang="ts">
	import Avatar from '$components/Avatar.svelte';
	import Comments from '$components/Comments.svelte';
	import ErrorState from '$components/ErrorState.svelte';
	import History from '$components/History.svelte';
	import MetaBadges from '$components/MetaBadges.svelte';
	import RichText from '$components/RichText.svelte';
	import Skeleton from '$components/Skeleton.svelte';
	import Tabs from '$components/Tabs.svelte';
	import { date, num } from '$lib/format';
	import { scratchUser, userHref, wrappedHref } from '$lib/links';
	import { get } from '$lib/resource.svelte';
	import type { User, UserCounts } from '$lib/types';
	import FeaturedProject from './FeaturedProject.svelte';
	import ForumActivity from './ForumActivity.svelte';
	import ForumRanks from './ForumRanks.svelte';
	import UserFollows from './UserFollows.svelte';
	import UserProjects from './UserProjects.svelte';
	import UserStudios from './UserStudios.svelte';

	let { username, tab }: { username: string; tab: string } = $props();
	// svelte-ignore state_referenced_locally
	const enc = encodeURIComponent(username);
	const user = get<User>(`/users/${enc}`);
	const name = $derived(user.data?.username ?? username);

	// svelte-ignore state_referenced_locally
	const counts = get<UserCounts>(`/users/${enc}/counts`);
	const c = $derived(counts.data);
	const TABS = $derived([
		{ id: 'projects', label: 'Projects', count: c?.projects },
		{ id: 'favorites', label: 'Favorites', count: c?.favorites },
		{ id: 'studios', label: 'Studios', count: c?.studios },
		{ id: 'followers', label: 'Followers', count: c?.followers },
		{ id: 'following', label: 'Following', count: c?.following },
		{ id: 'comments', label: 'Comments', count: c ? c.comments_received + c.comments_written : undefined },
		{ id: 'forum', label: 'Forum activity' },
		{ id: 'history', label: 'History' }
	]);
	let commentsView = $state<'received' | 'written'>('received');
	const current = $derived(TABS.some((t) => t.id === tab) ? tab : 'projects');
</script>

<svelte:head><title>{name} · Scrabase</title></svelte:head>

{#if user.loading && !user.data}
	<section class="box" data-cat="users"><div class="box-body head-skel">
		<div class="sk" style:width="90px" style:height="90px"></div>
		<div style:flex="1"><Skeleton count={3} /></div>
	</div></section>
	<div class="box" data-cat="users"><div class="box-body"><Skeleton kind="grid" count={6} /></div></div>
{:else if user.error}
	<section class="box" data-cat="users"><div class="box-body">
		<ErrorState error={user.error} retry={user.retry} what={`a user called “${username}”`}>
			{#snippet notFound()}
				<p class="muted">
					They may not be archived yet, or the name may be misspelled.
				</p>
				<a class="btn ghost" href={scratchUser(username)} rel="noopener noreferrer" target="_blank">Look on scratch.mit.edu</a>
			{/snippet}
		</ErrorState>
	</div></section>
{:else if user.data}
	{@const u = user.data}
	<section data-cat="users" class="box profile">
		<div class="box-body top">
			<Avatar src={u.avatar_url} name={u.username} size={90} />
			<div class="who">
				<h1>
					{u.username}
					{#if u.scratch_team}<span class="badge solid">Scratch Team</span>{/if}
					<MetaBadges meta={u._meta} />
				</h1>
				<p class="metarow">
					{#if u.rank}<span>{u.rank}</span>{/if}
					{#if u.country}<span>{u.country}</span>{/if}
					{#if u.joined_at}<span>Joined {date(u.joined_at)}</span>{/if}
					<span><MetaBadges meta={u._meta} showScraped /></span>
					<a href={scratchUser(u.username)} rel="noopener noreferrer" target="_blank">View on Scratch ↗</a>
					<a href={wrappedHref(u.username)}>Scratch Wrapped</a>
				</p>
			</div>
		</div>
		{#if !u._meta.last_scraped}
			<div class="box-body stub">
				<p class="muted">
					We haven't archived this profile yet.
				</p>
			</div>
		{/if}
	</section>

	{#if u._meta.last_scraped}
		<div class="about">
			{#if u.featured_project}
				<FeaturedProject fp={u.featured_project} />
			{/if}
			<div class="texts" class:full={!u.featured_project}>
				<section class="box" data-cat="users">
					<div class="box-head"><h2>About me</h2></div>
					<div class="box-body">
						{#if u.bio}<RichText text={u.bio} clamp={500} />{:else}<p class="muted">Nothing written here.</p>{/if}
					</div>
				</section>
				<section class="box" data-cat="users">
					<div class="box-head"><h2>What I'm working on</h2></div>
					<div class="box-body">
						{#if u.status}<RichText text={u.status} clamp={500} />{:else}<p class="muted">Nothing written here.</p>{/if}
					</div>
				</section>
				<ForumRanks {enc} />
			</div>
		</div>
	{/if}

	<Tabs label="Profile sections" tabs={TABS} {current} href={(id) => userHref(u.username, id)} />

	<section class="box" data-cat="users" aria-label={TABS.find((t) => t.id === current)?.label}>
		<div class="box-body">
			{#key current}
				{#if current === 'projects'}
					<UserProjects path={`/users/${enc}/projects`} what="projects" empty="No shared projects archived yet." />
				{:else if current === 'favorites'}
					<UserProjects path={`/users/${enc}/favorites`} what="favorites" empty="No favorites archived yet." />
				{:else if current === 'studios'}
					<UserStudios {enc} />
				{:else if current === 'followers'}
					<UserFollows path={`/users/${enc}/followers`} what="followers" empty="No followers archived yet." />
				{:else if current === 'following'}
					<UserFollows path={`/users/${enc}/following`} what="following" empty="Not following anyone we know of." />
				{:else if current === 'comments'}
					<div class="seg" role="group" aria-label="Which comments">
						<button type="button" aria-pressed={commentsView === 'received'} onclick={() => (commentsView = 'received')}
							>On their profile{#if c}&nbsp;({num(c.comments_received)}){/if}</button
						>
						<button type="button" aria-pressed={commentsView === 'written'} onclick={() => (commentsView = 'written')}
							>Written by them{#if c}&nbsp;({num(c.comments_written)}){/if}</button
						>
					</div>
					<div class="comments">
						{#key commentsView}
							{#if commentsView === 'received'}
								<Comments path={`/users/${enc}/comments`} what="profile comments" empty="No comments on their profile archived yet." />
							{:else}
								<Comments path={`/users/${enc}/comments-written`} what="their comments" where empty="No comments by them archived yet." />
							{/if}
						{/key}
					</div>
				{:else if current === 'forum'}
					<ForumActivity {enc} username={u.username} />
				{:else if current === 'history'}
					<History path={`/users/${enc}/history`} what="this profile's history" />
				{/if}
			{/key}
		</div>
	</section>
{/if}

<style>
	.comments {
		margin-top: 14px;
	}
	.head-skel {
		display: flex;
		gap: 18px;
	}
	.top {
		display: flex;
		gap: 18px;
		align-items: center;
	}
	.who {
		min-width: 0;
	}
	h1 {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 6px 10px;
		margin: 0 0 4px;
	}
	.metarow {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 16px;
		margin: 0;
		color: var(--ink-2);
		font-size: 0.9rem;
	}
	.stub {
		border-top: 1px solid var(--border);
	}
	.stub p {
		margin: 0;
	}
	.about {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		gap: 0 20px;
	}
	.texts.full {
		grid-column: 1 / -1;
	}
	@media (max-width: 760px) {
		.about {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	@media (max-width: 480px) {
		.top {
			align-items: flex-start;
			gap: 12px;
		}
		.top :global(.av) {
			width: 64px !important;
			height: 64px !important;
		}
	}
</style>
