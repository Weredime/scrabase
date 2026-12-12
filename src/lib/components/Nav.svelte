<script lang="ts">
	import { assets } from '$app/paths';
	import { afterNavigate, goto } from '$app/navigation';
	import { page } from '$app/state';
	import { forumsHref, homeHref, insightsHref, projectsHref, scratchersHref, searchHref, studiosHref } from '$lib/links';
	import { resolve } from '$app/paths';

	// A project page counts as Projects, a profile as Scratchers, and so on.
	const items = [
		{ href: forumsHref(), label: 'Forums', match: [resolve('/forums')] },
		{ href: projectsHref(), label: 'Projects', match: [resolve('/projects')] },
		{ href: studiosHref(), label: 'Studios', match: [resolve('/studios')] },
		{ href: scratchersHref(), label: 'Scratchers', match: [resolve('/scratchers'), resolve('/users')] },
		{ href: insightsHref(), label: 'Insights', match: [resolve('/insights')] }
	];
	const under = (m: string) => page.url.pathname === m || page.url.pathname.startsWith(m + '/');
	const current = (ms: string[]) => ms.some(under);

	let q = $state('');
	function search(e: SubmitEvent) {
		e.preventDefault();
		const v = q.trim();
		goto(searchHref(v || undefined));
		q = '';
	}
	// On phones the links fold into a menu, closed again after each navigation.
	let open = $state(false);
	afterNavigate(() => (open = false));
</script>

<a class="skip" href="#main">Skip to content</a>
<header class="nav">
	<div class="wrap inner">
		<a class="wordmark" href={homeHref()}
			><img src="{assets}/brand/scrabase-logo-white.svg" alt="Scrabase" width="108" height="34" /></a
		>
		<button
			class="menu"
			type="button"
			aria-expanded={open}
			aria-controls="main-nav"
			aria-label={open ? 'Close menu' : 'Open menu'}
			onclick={() => (open = !open)}
		>
			<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
				{#if open}<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
				{:else}<path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />{/if}
			</svg>
		</button>
		<nav aria-label="Main" id="main-nav" class:open>
			<ul>
				{#each items as it (it.href)}
					<li>
						<a href={it.href} aria-current={current(it.match) ? 'page' : undefined}>{it.label}</a>
					</li>
				{/each}
				<li class="search">
					<form role="search" onsubmit={search} class:here={under(resolve('/search'))}>
						<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"
							><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.6" /><path
								d="M15.5 15.5L20 20"
								stroke="currentColor"
								stroke-width="2.6"
								stroke-linecap="round"
							/></svg
						>
						<label class="visually-hidden" for="nav-q">Search Scrabase</label>
						<input id="nav-q" type="search" bind:value={q} placeholder="Search" autocomplete="off" maxlength="200" />
					</form>
				</li>
				<li class="docs"><a href="/docs">API</a></li>
			</ul>
		</nav>
	</div>
</header>

<style>
	.skip {
		position: absolute;
		left: 8px;
		top: -40px;
		z-index: 100;
		background: var(--surface);
		color: var(--link);
		padding: 6px 12px;
		border-radius: 999px;
		font-weight: 700;
	}
	.skip:focus {
		top: 8px;
	}
	.nav {
		background: var(--brand);
		color: var(--on-brand);
		position: sticky;
		top: 0;
		z-index: 50;
		border-bottom: 5px solid var(--brand-edge);
	}
	.inner {
		display: flex;
		align-items: center;
		gap: 18px;
		height: 66px;
	}
	.wordmark {
		display: inline-flex;
		align-items: center;
		flex: none;
		transition: transform 0.15s;
	}
	.wordmark:hover {
		transform: rotate(-2deg) scale(1.03);
	}
	.wordmark img {
		display: block;
		height: 42px;
		width: auto;
	}
	.menu {
		display: none;
		margin-left: auto;
		background: var(--brand-press);
		border: 0;
		border-bottom: 3px solid var(--brand-edge);
		color: var(--on-brand);
		padding: 7px;
		border-radius: 12px;
		cursor: pointer;
	}
	nav {
		min-width: 0;
		flex: 1;
	}
	ul {
		display: flex;
		align-items: center;
		gap: 4px;
		list-style: none;
		margin: 0;
		padding: 0;
	}
	li.search {
		margin-left: auto;
	}
	nav a {
		display: flex;
		align-items: center;
		gap: 6px;
		padding: 7px 14px;
		border-radius: 999px;
		color: var(--on-brand);
		font-family: var(--display);
		font-weight: 600;
		font-size: 1.05rem;
		white-space: nowrap;
		transition: background 0.15s, color 0.15s;
	}
	nav a:hover {
		background: rgba(255, 255, 255, 0.14);
		text-decoration: none;
	}
	nav a[aria-current='page'] {
		background: #fff;
		color: var(--brand);
		box-shadow: inset 0 -3px 0 rgba(0, 0, 0, 0.12);
	}
	li.search form {
		display: flex;
		align-items: center;
		gap: 6px;
		padding: 0 6px 0 12px;
		height: 40px;
		border-radius: 999px;
		background: var(--brand-press);
		box-shadow: inset 0 -3px 0 var(--brand-edge);
		color: var(--on-brand);
		transition: background 0.15s;
	}
	li.search form:focus-within,
	li.search form.here {
		background: #fff;
		color: var(--brand);
		box-shadow: inset 0 -3px 0 rgba(0, 0, 0, 0.12);
	}
	li.search input {
		width: 150px;
		border: 0;
		background: transparent;
		color: inherit;
		font-family: var(--display);
		font-weight: 600;
		font-size: 1rem;
		outline: none;
		transition: width 0.2s;
	}
	li.search form:focus-within input {
		width: 210px;
	}
	li.search input::placeholder {
		color: inherit;
		opacity: 0.8;
	}
	li.search svg {
		flex: none;
	}
	nav a:focus-visible,
	.wordmark:focus-visible,
	.menu:focus-visible {
		outline-color: #fff;
	}
	@media (max-width: 1080px) {
		li.search input,
		li.search form:focus-within input {
			width: 90px;
		}
		nav a {
			padding: 7px 11px;
		}
	}
	/* Phones and narrow windows: a menu button, and the links in a panel below the bar. */
	@media (max-width: 820px) {
		.menu {
			display: inline-flex;
		}
		.inner {
			height: 60px;
		}
		.wordmark img {
			height: 36px;
		}
		nav {
			display: none;
			position: absolute;
			top: 100%;
			left: 0;
			right: 0;
			background: var(--brand);
			border-bottom: 5px solid var(--brand-edge);
			padding: 8px var(--gutter) 14px;
		}
		nav.open {
			display: block;
		}
		ul {
			flex-direction: column;
			align-items: stretch;
		}
		li.search {
			margin: 4px 0;
			order: -1;
		}
		li.search input,
		li.search form:focus-within input {
			width: 100%;
			flex: 1;
		}
		li.search form {
			height: 46px;
		}
		nav a {
			padding: 11px 16px;
			font-size: 1.1rem;
		}
	}
</style>
