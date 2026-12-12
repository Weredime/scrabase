<script lang="ts">
	import { goto, replaceState } from '$app/navigation';
	import { page } from '$app/state';
	import Avatar from '$components/Avatar.svelte';
	import ErrorState from '$components/ErrorState.svelte';
	import Skeleton from '$components/Skeleton.svelte';
	import { avatarFor, num } from '$lib/format';
	import { scratchUser, userHref, wrappedHref } from '$lib/links';
	import { get } from '$lib/resource.svelte';
	import type { Wrapped, WrappedYears } from '$lib/wrapped';
	import { buildCards } from './cards';
	import StoryCard from './StoryCard.svelte';

	let { username, year }: { username: string; year: number } = $props();
	// svelte-ignore state_referenced_locally
	const enc = encodeURIComponent(username);
	// svelte-ignore state_referenced_locally
	const wr = get<Wrapped>(`/users/${enc}/wrapped`, { year });
	const years = get<WrappedYears>(`/users/${enc}/wrapped/years`);

	const name = $derived(wr.data?.user.username ?? username);
	const cards = $derived(wr.data ? buildCards(wr.data) : []);
	const view = $derived(page.url.searchParams.get('view') === 'list' ? 'list' : 'story');
	let index = $state(0);
	let copied = $state(false);
	let stage: HTMLElement | undefined = $state();
	const yearList = $derived.by(() => {
		const ys = (years.data?.years ?? []).map((y) => y.year);
		return ys.includes(year) ? ys : [...ys, year].sort((a, b) => b - a);
	});

	function go(i: number) {
		index = Math.max(0, Math.min(cards.length - 1, i));
		// #N links to a card; shallow, so it doesn't add history entries or reload anything.
		replaceState(index ? `#${index + 1}` : page.url.pathname + page.url.search, {});
	}
	// Open at the card a shared #N link points to.
	let opened = false;
	$effect(() => {
		if (opened || !cards.length) return;
		opened = true;
		const n = Number(location.hash.slice(1));
		if (Number.isInteger(n) && n > 1) index = Math.min(cards.length, n) - 1;
	});
	function setView(v: 'story' | 'list') {
		const u = new URL(page.url);
		if (v === 'list') u.searchParams.set('view', 'list');
		else u.searchParams.delete('view');
		goto(u.pathname + u.search, { replaceState: true, noScroll: true, keepFocus: true });
	}
	function pickYear(e: Event) {
		const y = (e.currentTarget as HTMLSelectElement).value;
		goto(wrappedHref(name, y) + (view === 'list' ? '?view=list' : ''));
	}
	async function share() {
		const url = new URL(wrappedHref(name, year), location.origin).toString();
		try {
			if (navigator.share) await navigator.share({ title: `${name}'s ${year} on Scratch`, url });
			else {
				await navigator.clipboard.writeText(url);
				copied = true;
				setTimeout(() => (copied = false), 2000);
			}
		} catch {
			/* dismissed */
		}
	}

	function onKey(e: KeyboardEvent) {
		if (view !== 'story' || !cards.length || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
		const el = e.target as HTMLElement | null;
		if (el?.closest('input, select, textarea, [role="slider"], .seg')) return;
		const moves: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 };
		if (e.key in moves) go(index + moves[e.key]);
		else if (e.key === 'Home') go(0);
		else if (e.key === 'End') go(cards.length - 1);
		else return;
		e.preventDefault();
	}

	// Swipe on touch screens; a tap on the left third goes back, elsewhere forward.
	let start: { x: number; y: number; t: number } | null = null;
	function down(e: PointerEvent) {
		start = { x: e.clientX, y: e.clientY, t: Date.now() };
	}
	function up(e: PointerEvent) {
		if (!start) return;
		const dx = e.clientX - start.x;
		const dy = e.clientY - start.y;
		const s = start;
		start = null;
		if ((e.target as HTMLElement).closest('a, button, select, .chart, .bars')) return;
		if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) {
			go(index + (dx < 0 ? 1 : -1));
		} else if (Math.abs(dx) < 8 && Math.abs(dy) < 8 && Date.now() - s.t < 500 && stage) {
			const r = stage.getBoundingClientRect();
			go(index + (e.clientX - r.left < r.width / 3 ? -1 : 1));
		}
	}
</script>

<svelte:window onkeydown={onKey} />
<svelte:head><title>{name}'s {year} · Scratch Wrapped · Scrabase</title></svelte:head>

<header class="wh">
	<div class="who">
		<Avatar src={avatarFor(wr.data?.user.id, 60)} name={name} size={44} decorative />
		<div class="titles">
			<h1><a href={userHref(name)}>{name}</a>'s {year}</h1>
			<p class="muted small">Scratch Wrapped{wr.data?.partial ? ' · the year so far' : ''} · times in UTC</p>
		</div>
	</div>
	<div class="ctrls">
		<label class="visually-hidden" for="wr-year">Year</label>
		<select id="wr-year" value={String(year)} onchange={pickYear}>
			{#each yearList as y (y)}
				{@const a = years.data?.years.find((x) => x.year === y)}
				<option value={String(y)}>{y}{a ? '' : ' (no activity)'}</option>
			{/each}
		</select>
		<div class="seg" role="group" aria-label="Show as">
			<button type="button" aria-pressed={view === 'story'} onclick={() => setView('story')}>Story</button>
			<button type="button" aria-pressed={view === 'list'} onclick={() => setView('list')}>List</button>
		</div>
		<button class="btn ghost small" type="button" onclick={share}>{copied ? 'Link copied' : 'Share'}</button>
	</div>
</header>

{#if wr.loading && !wr.data}
	<div class="box"><div class="box-body"><Skeleton count={6} /></div></div>
{:else if wr.error}
	<div class="box"><div class="box-body">
		<ErrorState error={wr.error} retry={wr.retry} what={`a user called “${username}”`}>
			{#snippet notFound()}
				<p class="muted">We have no profile or forum posts archived under that name.</p>
				<a class="btn ghost" href={scratchUser(username)} rel="noopener noreferrer" target="_blank">Look on scratch.mit.edu</a>
			{/snippet}
		</ErrorState>
	</div></div>
{:else if wr.data}
	{#if view === 'story'}
		<section
			class="stage"
			aria-roledescription="carousel"
			aria-label="{name}'s {year} on Scratch"
			bind:this={stage}
			onpointerdown={down}
			onpointerup={up}
			onpointercancel={() => (start = null)}
		>
			<ol class="progress" aria-label="Cards">
				{#each cards as c, i (c.id)}
					<li>
						<button
							type="button"
							class:done={i < index}
							class:on={i === index}
							aria-label="Card {i + 1}: {c.kicker}"
							aria-current={i === index ? 'step' : undefined}
							onclick={() => go(i)}
						></button>
					</li>
				{/each}
			</ol>
			{#key index}
				<div class="slide" role="group" aria-roledescription="card" aria-label="{index + 1} of {cards.length}">
					<StoryCard card={cards[index]} mode="story" />
				</div>
			{/key}
			<div class="nav">
				<button class="arrow" type="button" onclick={() => go(index - 1)} disabled={index === 0} aria-label="Previous card">‹</button>
				<span class="count num" aria-live="polite">{index + 1} / {cards.length}<span class="visually-hidden">: {cards[index].kicker}</span></span>
				<button class="arrow" type="button" onclick={() => go(index + 1)} disabled={index === cards.length - 1} aria-label="Next card">›</button>
			</div>
		</section>
		<p class="hint muted small">← → keys, swipe, or tap the sides. <button class="linkish" type="button" onclick={() => setView('list')}>View all as a list</button></p>
	{:else}
		<div class="list">
			{#each cards as c (c.id)}
				<div class:wide={!!c.chart || c.id === 'intro' || c.id === 'outro'}><StoryCard card={c} mode="list" /></div>
			{/each}
		</div>
	{/if}
	{#if years.data && years.data.years.length > 1}
		<nav class="others" aria-label="Other years">
			<h2>Other years</h2>
			<ul>
				{#each years.data.years as y (y.year)}
					<li>
						<a href={wrappedHref(name, y.year) + (view === 'list' ? '?view=list' : '')} aria-current={y.year === year ? 'page' : undefined}>
							<strong>{y.year}</strong>
							<span class="muted small">{num(y.forum_posts)} posts · {num(y.projects)} projects · {num(y.comments)} comments</span>
						</a>
					</li>
				{/each}
			</ul>
		</nav>
	{/if}
	<p class="muted small note">
		Times are in UTC. Ranks are updated daily.
	</p>
{/if}

<style>
	.wh {
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 10px 16px;
		margin-bottom: 14px;
	}
	.who {
		display: flex;
		align-items: center;
		gap: 12px;
		min-width: 0;
	}
	.titles {
		min-width: 0;
	}
	h1 {
		font-size: 1.5rem;
		margin: 0;
	}
	.titles p {
		margin: 0;
	}
	.ctrls {
		display: flex;
		align-items: center;
		gap: 8px;
		flex-wrap: wrap;
	}
	select {
		font: inherit;
		font-size: 0.9rem;
		font-weight: 700;
		padding: 4px 12px;
		border-radius: 999px;
		border: 1px solid var(--border-strong);
		background: var(--surface);
		color: var(--ink);
		min-height: 32px;
	}
	.stage {
		position: relative;
		touch-action: pan-y;
		user-select: none;
		-webkit-user-select: none;
	}
	.progress {
		list-style: none;
		display: flex;
		gap: 4px;
		margin: 0 0 10px;
		padding: 0;
	}
	.progress li {
		flex: 1;
		display: flex;
	}
	.progress button {
		flex: 1;
		height: 14px;
		border: 0;
		padding: 5px 0;
		background: transparent;
		cursor: pointer;
	}
	.progress button::before {
		content: '';
		display: block;
		height: 4px;
		border-radius: 2px;
		background: var(--border-strong);
	}
	.progress button.done::before {
		background: var(--series);
		opacity: 0.55;
	}
	.progress button.on::before {
		background: var(--series);
	}
	.slide {
		height: clamp(460px, calc(100svh - 240px), 720px);
		animation: in 0.25s ease-out;
	}
	.slide :global(.card) {
		height: 100%;
	}
	@keyframes in {
		from {
			opacity: 0;
			transform: translateY(8px);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.slide {
			animation: none;
		}
	}
	.nav {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 18px;
		margin-top: 12px;
	}
	.arrow {
		width: 44px;
		height: 44px;
		border-radius: 999px;
		border: 1px solid var(--border-strong);
		background: var(--surface);
		color: var(--ink);
		font-size: 1.6rem;
		line-height: 1;
		cursor: pointer;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		padding-bottom: 3px;
	}
	.arrow:hover:not([disabled]) {
		background: var(--surface-3);
	}
	.arrow[disabled] {
		opacity: 0.4;
		cursor: default;
	}
	.count {
		font-weight: 700;
		color: var(--ink-2);
		min-width: 4em;
		text-align: center;
	}
	.hint {
		text-align: center;
		margin: 8px 0 22px;
	}
	.linkish {
		border: 0;
		background: none;
		padding: 0;
		font: inherit;
		color: var(--link);
		cursor: pointer;
		font-weight: 700;
	}
	.list {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 14px;
		margin-bottom: 22px;
	}
	.list > div {
		display: flex;
		min-width: 0;
	}
	.list > div > :global(.card) {
		flex: 1;
	}
	.list .wide {
		grid-column: 1 / -1;
	}
	.others h2 {
		font-size: 1.05rem;
	}
	.others ul {
		list-style: none;
		padding: 0;
		margin: 0 0 16px;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
		gap: 8px;
	}
	.others a {
		display: flex;
		flex-direction: column;
		padding: 8px 12px;
		border-radius: 10px;
		border: 1px solid var(--border);
		background: var(--surface);
		color: var(--ink);
	}
	.others a:hover {
		text-decoration: none;
		background: var(--surface-3);
	}
	.others a[aria-current='page'] {
		border-color: var(--brand);
		box-shadow: inset 0 0 0 1px var(--brand);
	}
	.note {
		max-width: 720px;
	}
	@media (max-width: 640px) {
		.list {
			grid-template-columns: minmax(0, 1fr);
		}
		.slide {
			height: clamp(440px, calc(100svh - 250px), 680px);
		}
	}
</style>
