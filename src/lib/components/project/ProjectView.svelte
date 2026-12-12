<script lang="ts">
	import Comments from '$components/Comments.svelte';
	import ErrorState from '$components/ErrorState.svelte';
	import History from '$components/History.svelte';
	import MetaBadges from '$components/MetaBadges.svelte';
	import RichText from '$components/RichText.svelte';
	import Skeleton from '$components/Skeleton.svelte';
	import StudioList from '$components/StudioList.svelte';
	import Tabs from '$components/Tabs.svelte';
	import UserLink from '$components/UserLink.svelte';
	import { date, num } from '$lib/format';
	import { projectHref, scratchProject } from '$lib/links';
	import { get } from '$lib/resource.svelte';
	import type { Project } from '$lib/types';
	import ProjectStatsCharts from './ProjectStatsCharts.svelte';
	import RemixTree from './RemixTree.svelte';

	let { id, tab }: { id: number; tab: string } = $props();
	// svelte-ignore state_referenced_locally
	const p = get<Project>(`/projects/${id}`);

	const TABS = $derived([
		{ id: 'remixes', label: 'Remixes' },
		{ id: 'studios', label: 'Studios' },
		{ id: 'comments', label: 'Comments' },
		{ id: 'history', label: 'History' }
	]);
	const current = $derived(TABS.some((t) => t.id === tab) ? tab : 'remixes');
	const title = $derived(p.data?.title ?? `Project #${id}`);
	// The TurboWarp player is heavy (the whole project plus a VM), so it only
	// loads when someone presses play; until then it's just the thumbnail.
	let playing = $state(false);
	$effect(() => {
		void id;
		playing = false;
	});
</script>

<svelte:head><title>{title} · Scrabase</title></svelte:head>

{#if p.loading && !p.data}
	<div class="box" data-cat="projects"><div class="box-body"><Skeleton count={2} /></div></div>
	<div class="layout">
		<div class="sk" style:aspect-ratio="4/3"></div>
		<div class="box" data-cat="projects"><div class="box-body"><Skeleton count={6} /></div></div>
	</div>
{:else if p.error}
	<section class="box" data-cat="projects"><div class="box-body">
		<ErrorState error={p.error} retry={p.retry} what={`project #${id}`}>
			{#snippet notFound()}
				<p class="muted">It may be unshared, or not archived yet.</p>
				<a class="btn ghost" href={scratchProject(id)} target="_blank" rel="noopener noreferrer">Look on scratch.mit.edu</a>
			{/snippet}
		</ErrorState>
	</div></section>
{:else if p.data}
	{@const pr = p.data}
	<header class="phead">
		<h1>{title}</h1>
		<p class="by">
			{#if pr.author}by <UserLink user={pr.author} />{/if}
			<MetaBadges meta={pr._meta} />
			{#if pr.visibility && pr.visibility !== 'visible'}<span class="badge neutral">{pr.visibility}</span>{/if}
			{#if pr.public === false}<span class="badge neutral">Unshared</span>{/if}
			<a class="small" href={scratchProject(pr.id)} target="_blank" rel="noopener noreferrer">View on Scratch ↗</a>
		</p>
		{#if pr.remix_parent_id}
			<p class="remix small">
				Remix of <a href={projectHref(pr.remix_parent_id)}>project #{pr.remix_parent_id}</a>
				{#if pr.remix_root_id && pr.remix_root_id !== pr.remix_parent_id}
					· original: <a href={projectHref(pr.remix_root_id)}>#{pr.remix_root_id}</a>
				{/if}
			</p>
		{/if}
	</header>

	<div class="layout">
		<div class="left">
			{#if pr._meta.deleted || pr.public === false || pr.is_published === false}
				<!-- TurboWarp can only load shared projects; show the archived thumbnail instead. -->
				<div class="thumb">
					<img src={pr.image_url} alt="Thumbnail of {title}" referrerpolicy="no-referrer" />
				</div>
			{:else}
				<div class="player">
					{#if playing}
						<iframe
							src="https://turbowarp.org/{pr.id}/embed?autoplay"
							title="Play {title} in TurboWarp"
							allowtransparency={true}
							allowfullscreen
							scrolling="no"
							referrerpolicy="no-referrer"
						></iframe>
					{:else}
						<button class="poster" type="button" onclick={() => (playing = true)} aria-label="Play {title}">
							<img src={pr.image_url} alt="" referrerpolicy="no-referrer" />
							<span class="play" aria-hidden="true">
								<svg viewBox="0 0 24 24" width="34" height="34"><path d="M8 5.5v13l11-6.5z" fill="currentColor" /></svg>
							</span>
						</button>
					{/if}
				</div>
				<p class="muted small player-note">
					Plays in <a href="https://turbowarp.org/{pr.id}" rel="noopener">TurboWarp</a>.
				</p>
			{/if}
			<ul class="stats" aria-label="Project stats">
				<li><span class="v">{num(pr.stats.views)}</span><span class="l">views</span></li>
				<li><span class="v">{num(pr.stats.loves)}</span><span class="l">loves</span></li>
				<li><span class="v">{num(pr.stats.favorites)}</span><span class="l">favorites</span></li>
				<li><span class="v">{num(pr.stats.remixes)}</span><span class="l">remixes</span></li>
			</ul>
			<dl class="dates small">
				<div><dt>Shared</dt><dd>{date(pr.shared_at)}</dd></div>
				<div><dt>Modified</dt><dd>{date(pr.modified_at)}</dd></div>
				<div><dt>Created</dt><dd>{date(pr.created_at)}</dd></div>
			</dl>
		</div>
		<div class="right">
			{#if !pr._meta.last_scraped}
				<section class="box" data-cat="projects"><div class="box-body">
					<p class="muted">We haven't archived this project's details yet.</p>
				</div></section>
			{:else}
				<section class="box" data-cat="projects">
					<div class="box-head"><h2>Instructions</h2></div>
					<div class="box-body">
						{#if pr.instructions}<RichText text={pr.instructions} clamp={700} />{:else}<p class="muted">None given.</p>{/if}
					</div>
				</section>
				<section class="box" data-cat="projects">
					<div class="box-head"><h2>Notes and Credits</h2></div>
					<div class="box-body">
						{#if pr.description}<RichText text={pr.description} clamp={700} />{:else}<p class="muted">None given.</p>{/if}
					</div>
				</section>
			{/if}
		</div>
	</div>

	<section class="box" data-cat="projects">
		<div class="box-head"><h2>Stats over time</h2></div>
		<div class="box-body"><ProjectStatsCharts {id} /></div>
	</section>

	<Tabs label="Project sections" tabs={TABS} {current} href={(t) => projectHref(id, t)} />
	<section class="box" data-cat="projects" aria-label={TABS.find((t) => t.id === current)?.label}>
		<div class="box-body">
			{#key current}
				{#if current === 'remixes'}
					<RemixTree {id} total={pr.stats.remixes} />
				{:else if current === 'studios'}
					<StudioList path={`/projects/${id}/studios`} empty="Not in any studio we know of." />
				{:else if current === 'comments'}
					{#if pr.comments_allowed === false}<p class="muted small">Comments are turned off for this project.</p>{/if}
					<Comments path={`/projects/${id}/comments`} />
				{:else}
					<History path={`/projects/${id}/history`} what="this project's history" />
				{/if}
			{/key}
		</div>
	</section>
{/if}

<style>
	.phead {
		margin-bottom: 16px;
	}
	h1 {
		margin-bottom: 4px;
	}
	.by {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px 12px;
		margin: 0;
		color: var(--ink-2);
	}
	.remix {
		margin: 6px 0 0;
		color: var(--ink-2);
	}
	.layout {
		display: grid;
		grid-template-columns: minmax(0, 480px) minmax(0, 1fr);
		gap: 20px;
		margin-bottom: 4px;
	}
	.thumb {
		aspect-ratio: 4 / 3;
		border-radius: var(--radius);
		overflow: hidden;
		background: var(--surface-3);
		border: 1px solid var(--border);
		box-shadow: var(--shadow);
	}
	/* TurboWarp's embed is a 480x360 stage plus its controls bar: 482x412 is the
	   size it's designed for, so keep that shape and it never letterboxes. */
	.player {
		aspect-ratio: 482 / 412;
		border-radius: var(--radius);
		overflow: hidden;
		background: var(--surface-3);
		border: 1px solid var(--border);
		box-shadow: var(--shadow);
	}
	.player iframe {
		width: 100%;
		height: 100%;
		border: 0;
		display: block;
	}
	.poster {
		all: unset;
		position: relative;
		display: block;
		width: 100%;
		height: 100%;
		cursor: pointer;
		background: #000;
	}
	.poster img {
		width: 100%;
		height: 100%;
		object-fit: contain;
		display: block;
		opacity: 0.85;
		transition: opacity 0.15s;
	}
	.play {
		position: absolute;
		inset: 0;
		margin: auto;
		width: 76px;
		height: 76px;
		border-radius: 50%;
		display: grid;
		place-items: center;
		background: var(--brand);
		color: var(--on-brand);
		box-shadow: 0 4px 18px rgb(0 0 0 / 0.35);
		transition: transform 0.15s;
	}
	.play svg {
		margin-left: 4px;
	}
	.poster:hover img {
		opacity: 1;
	}
	.poster:hover .play {
		transform: scale(1.06);
	}
	.poster:focus-visible {
		outline: 3px solid var(--brand);
		outline-offset: -3px;
	}
	.player-note {
		margin: 6px 0 0;
	}
	.thumb img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.stats {
		list-style: none;
		padding: 0;
		margin: 14px 0 10px;
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 8px;
	}
	.stats li {
		display: flex;
		flex-direction: column;
		align-items: center;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: 8px;
		padding: 8px 4px;
		min-width: 0;
	}
	.stats .v {
		font-weight: 700;
		font-size: 1.02rem;
		max-width: 100%;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.stats .l {
		font-size: 0.78rem;
		color: var(--muted);
	}
	.dates {
		display: flex;
		gap: 18px;
		flex-wrap: wrap;
		margin: 0 0 20px;
		color: var(--ink-2);
	}
	.dates div {
		display: flex;
		gap: 6px;
	}
	dt {
		font-weight: 700;
	}
	dd {
		margin: 0;
	}
	.right {
		min-width: 0;
	}
	@media (max-width: 820px) {
		.layout {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	@media (max-width: 420px) {
		.stats {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
</style>
