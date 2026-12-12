<script lang="ts">
	import { assets } from '$app/paths';
	import JumpBox from '$components/JumpBox.svelte';
	import LatestFeed from '$components/latest/LatestFeed.svelte';
	import UserLink from '$components/UserLink.svelte';
	import { compact, num } from '$lib/format';
	import { forumsHref, insightsHref, latestHref, projectHref, scratchersHref, userHref } from '$lib/links';
	import { LiveCounts, perMinute } from '$lib/live.svelte';
	import { get } from '$lib/resource.svelte';
	import type { Counts, Page, LeaderboardEntry } from '$lib/types';

	const live = new LiveCounts();
	const top = get<Page<LeaderboardEntry>>('/forums/leaderboard', { limit: 5 });

	// Each count gets its category's colour, like Scratch's block categories.
	const TILES: { key: keyof Counts; label: string; cat: string }[] = [
		{ key: 'users', label: 'Scratchers', cat: 'users' },
		{ key: 'projects', label: 'Projects', cat: 'projects' },
		{ key: 'studios', label: 'Studios', cat: 'studios' },
		{ key: 'forum_topics', label: 'Forum topics', cat: 'forums' },
		{ key: 'forum_posts', label: 'Forum posts', cat: 'stats' }
	];
	const PANELS = [
		{ kind: 'forum-posts', title: 'Forum posts', cat: 'forums' },
		{ kind: 'forum-topics', title: 'Forum topics', cat: 'forums' },
		{ kind: 'project-comments', title: 'Project comments', cat: 'comments' },
		{ kind: 'studio-comments', title: 'Studio comments', cat: 'studios' },
		{ kind: 'profile-comments', title: 'Profile comments', cat: 'users' },
		{ kind: 'projects', title: 'Shared projects', cat: 'projects' }
	] as const;

	// Screen readers get a calm summary at most once a minute, not every tick.
	let announced = $state('');
	let lastAnnounce = 0;
	$effect(() => {
		const s = live.stats;
		if (!s) return;
		const now = Date.now();
		if (now - lastAnnounce < 60_000) return;
		lastAnnounce = now;
		announced = `Indexed: ${TILES.map((t) => `${num(s.counts[t.key])} ${t.label.toLowerCase()}`).join(', ')}.`;
	});
</script>

<svelte:head><title>Scrabase: an archive of Scratch</title></svelte:head>

<section class="hero">
	<div class="hero-text">
		<span class="eyebrow">Unofficial Scratch archive</span>
		<h1>Look up anything on Scratch and see how it's changed.</h1>
		<p class="lede">
			Profiles, projects, studios and forum topics, with a copy of every version we've seen. Deleted things stay here too.
		</p>
		<JumpBox />
		<p class="try small">
			Try <a href={userHref('griffpatch')}>griffpatch</a>, project
			<a href={projectHref(10128407)}>10128407</a>, or the <a href={forumsHref()}>forums</a>.
		</p>
	</div>
	<div class="hero-art" aria-hidden="true">
		<!-- Rendered once with scratchblocks (Scratch 3 style), so the page doesn't load the library. -->
		<img src="{assets}/images/hero-script.svg" alt="" width="356" height="322" />
	</div>
</section>

<section class="counts" aria-labelledby="live-h">
	<div class="section-head">
		<h2 id="live-h">Archived so far</h2>
		<span class="status small" data-status={live.status}>
			<span class="dot" aria-hidden="true"></span>
			{live.status === 'live'
				? 'Live'
				: live.status === 'polling'
					? 'Updating every 30s'
					: live.status === 'error'
						? 'Unavailable'
						: 'Connecting…'}
		</span>
	</div>
	<ul class="tiles">
		{#each TILES as t (t.key)}
			{@const rate = perMinute(live.stats?.rates[t.key])}
			<li class="tile" data-cat={t.cat}>
				<span class="label">{t.label}</span>
				{#if live.stats}
					<span class="value" title={num(live.stats.counts[t.key])}>{num(live.stats.counts[t.key])}</span>
					<span class="rate">{rate > 0 ? `+${num(rate)} a minute` : 'No change this minute'}</span>
				{:else if live.status === 'error'}
					<span class="value">–</span>
				{:else}
					<span class="value">…</span>
				{/if}
			</li>
		{/each}
	</ul>
	<p class="visually-hidden" aria-live="polite">{announced}</p>
</section>

<section class="latest" aria-labelledby="latest-h">
	<div class="section-head">
		<h2 id="latest-h">Latest</h2>
	</div>
	<div class="latest-grid">
		{#each PANELS as panel (panel.kind)}
			<section class="box" data-cat={panel.cat}>
				<div class="box-head">
					<h3>{panel.title}</h3>
					<a href={latestHref(panel.kind)} class="small">More</a>
				</div>
				<div class="box-body"><LatestFeed kind={panel.kind} compact /></div>
			</section>
		{/each}
	</div>
</section>

<section class="explore" aria-label="Explore">
	<a class="feature" data-cat="users" href={scratchersHref()}>
		<span class="f-title">Scratchers</span>
		<span class="f-text">Top forum posters, commenters and project makers.</span>
		{#if top.data}
			<ol class="podium">
				{#each top.data.data.slice(0, 3) as e (e.rank)}
					<li><span class="rk">{e.rank}</span>{e.user.username}<span class="pc">{compact(e.posts)}</span></li>
				{/each}
			</ol>
		{/if}
	</a>
	<a class="feature" data-cat="forums" href={forumsHref()}>
		<span class="f-title">Forums</span>
		<span class="f-text">Search old posts and see what was edited.</span>
		{#if live.stats}
			<span class="f-big">{compact(live.stats.counts.forum_posts)} posts</span>
		{/if}
	</a>
	<a class="feature" data-cat="stats" href={insightsHref()}>
		<span class="f-title">Insights</span>
		<span class="f-text">Yearly counts and a few odd records.</span>
		<span class="bars" aria-hidden="true"><i style:height="30%"></i><i style:height="55%"></i><i style:height="42%"></i><i style:height="80%"></i><i style:height="100%"></i></span>
	</a>
</section>

<style>
	.hero {
		display: grid;
		grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
		align-items: center;
		gap: 32px;
		padding: 24px 0 var(--section);
	}
	.hero h1 {
		font-size: clamp(2.3rem, 4.6vw, 3.6rem);
		font-weight: 700;
		line-height: 1.05;
		margin-bottom: 16px;
		max-width: 16ch;
	}
	.lede {
		font-size: 1.15rem;
		color: var(--ink-2);
		max-width: 46ch;
		margin-bottom: 26px;
	}
	.try {
		color: var(--muted);
		margin: 0;
	}
	.hero-art {
		display: flex;
		justify-content: center;
	}
	.hero-art img {
		width: 100%;
		max-width: 440px;
		height: auto;
		transform: rotate(-3deg);
		filter: drop-shadow(0 12px 22px rgba(20, 30, 70, 0.18));
	}

	.section-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		flex-wrap: wrap;
		margin-bottom: 18px;
	}
	.section-head h2 {
		margin: 0;
		font-size: 1.9rem;
	}
	.counts,
	.latest {
		margin-bottom: var(--section);
	}
	.status {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		padding: 5px 14px;
		border-radius: 999px;
		background: var(--surface);
		border: 2px solid var(--border);
		font-family: var(--display);
		font-weight: 600;
		color: var(--ink-2);
	}
	.dot {
		width: 10px;
		height: 10px;
		border-radius: 50%;
		background: var(--muted);
	}
	.status[data-status='live'] .dot {
		background: var(--c-forums);
		box-shadow: 0 0 0 4px var(--c-forums-soft);
		animation: pulse 2s ease-in-out infinite;
	}
	@keyframes pulse {
		50% {
			box-shadow: 0 0 0 7px transparent;
		}
	}
	.tiles {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(5, minmax(0, 1fr));
		gap: 16px;
	}
	.tile {
		padding-top: 20px;
	}
	.tile .rate {
		font-size: 0.85rem;
		font-weight: 600;
		opacity: 0.9;
	}

	.latest-grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--gap);
	}
	.latest-grid .box {
		margin: 0;
	}

	.explore {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--gap);
		margin-bottom: 12px;
	}
	.feature {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: 6px;
		min-height: 210px;
		padding: 26px 26px 22px;
		border-radius: var(--radius);
		background: var(--cat);
		border-bottom: 7px solid var(--cat-edge);
		color: #fff;
		text-decoration: none;
		overflow: hidden;
		transition: transform 0.15s;
	}
	.feature[data-cat='stats'] {
		color: #2a2208;
	}
	.feature:hover {
		text-decoration: none;
		transform: translateY(-3px) rotate(-0.5deg);
	}
	.f-title {
		font-family: var(--display);
		font-weight: 700;
		font-size: 1.6rem;
	}
	.f-text {
		font-weight: 500;
		opacity: 0.92;
		max-width: 30ch;
	}
	.f-big {
		margin-top: auto;
		font-family: var(--display);
		font-weight: 700;
		font-size: 2.1rem;
	}
	.podium {
		list-style: none;
		margin: auto 0 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 4px;
		font-family: var(--display);
		font-weight: 600;
	}
	.podium li {
		display: flex;
		gap: 10px;
		align-items: center;
	}
	.rk {
		display: inline-grid;
		place-items: center;
		width: 24px;
		height: 24px;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.22);
		font-size: 0.85rem;
	}
	.pc {
		margin-left: auto;
		opacity: 0.85;
	}
	.bars {
		margin-top: auto;
		display: flex;
		align-items: flex-end;
		gap: 8px;
		height: 70px;
	}
	.bars i {
		flex: 1;
		background: rgba(42, 34, 8, 0.82);
		border-radius: 6px 6px 2px 2px;
	}

	@media (max-width: 1000px) {
		.hero {
			grid-template-columns: 1fr;
		}
		.hero-art {
			display: none;
		}
		.tiles {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.latest-grid,
		.explore {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (max-width: 600px) {
		.hero {
			padding-top: 4px;
		}
		.tiles {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.tiles li:first-child {
			grid-column: 1 / -1;
		}
		.latest-grid,
		.explore {
			grid-template-columns: 1fr;
		}
		.section-head h2 {
			font-size: 1.5rem;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.status[data-status='live'] .dot {
			animation: none;
		}
		.feature,
		.feature:hover {
			transition: none;
			transform: none;
		}
	}
</style>
