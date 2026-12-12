<script lang="ts">
	import { assets } from '$app/paths';
	import '../app.css';
	import Nav from '$components/Nav.svelte';
	import {
		creditsHref,
		forumsHref,
		homeHref,
		insightsHref,
		privacyHref,
		projectsHref,
		scratchersHref,
		searchHref,
		studiosHref,
		termsHref
	} from '$lib/links';
	import { navigating } from '$app/state';

	let { children } = $props();
</script>

<Nav />
{#if navigating.to}<div class="progress" aria-hidden="true"></div>{/if}
<main id="main" class="wrap" tabindex="-1">
	{@render children()}
</main>
<footer class="foot">
	<div class="wrap foot-grid">
		<div class="about">
			<a href={homeHref()} class="foot-logo" aria-label="Scrabase home"
				><img src="{assets}/brand/scrabase-logo-white.svg" alt="Scrabase" width="152" height="48" /></a
			>
			<p class="tagline">An unofficial archive of Scratch profiles, projects, studios, comments and forum posts.</p>
			<p class="note">Scrabase is not affiliated with the Scratch Foundation.</p>
		</div>
		<nav class="col" aria-label="Explore">
			<h2>Explore</h2>
			<ul>
				<li><a href={forumsHref()}>Forums</a></li>
				<li><a href={projectsHref()}>Projects</a></li>
				<li><a href={studiosHref()}>Studios</a></li>
				<li><a href={scratchersHref()}>Scratchers</a></li>
				<li><a href={insightsHref()}>Insights</a></li>
				<li><a href={searchHref()}>Search</a></li>
			</ul>
		</nav>
		<nav class="col" aria-label="About">
			<h2>About</h2>
			<ul>
				<li><a href="/docs">API docs</a></li>
				<li><a href="https://scratch.mit.edu/discuss/topic/915521/" rel="noopener">Forum topic</a></li>
				<li><a href="https://github.com/Weredime/scrabase" rel="noopener">GitHub</a></li>
				<li><a href={creditsHref()}>Credits</a></li>
				<li><a href={termsHref()}>Terms</a></li>
				<li><a href={privacyHref()}>Privacy</a></li>
			</ul>
		</nav>
	</div>
	<div class="wrap legal">
		<a href="/">scrabase.weredime.dev</a>
	</div>
</footer>

<style>
	main {
		padding-top: 40px;
		padding-bottom: 72px;
		min-height: calc(100vh - 71px - 140px);
		outline: none;
	}
	.progress {
		position: fixed;
		top: 71px;
		left: 0;
		height: 3px;
		width: 40%;
		background: var(--series);
		z-index: 60;
		animation: prog 1s ease-in-out infinite;
	}
	@keyframes prog {
		from {
			transform: translateX(-100%);
		}
		to {
			transform: translateX(260%);
		}
	}
	.foot {
		position: relative;
		margin-top: 24px;
		background: #1f2333;
		color: #c3c8da;
		font-size: 0.95rem;
	}
	/* a strip of the category colours, like a row of Scratch blocks */
	.foot::before {
		content: '';
		display: block;
		height: 8px;
		background: linear-gradient(
			90deg,
			var(--c-users) 0 16.66%,
			var(--c-projects) 16.66% 33.33%,
			var(--c-studios) 33.33% 50%,
			var(--c-forums) 50% 66.66%,
			var(--c-comments) 66.66% 83.33%,
			var(--c-stats) 83.33% 100%
		);
	}
	.foot-grid {
		display: grid;
		grid-template-columns: minmax(0, 2fr) minmax(0, 1fr) minmax(0, 1fr);
		gap: 40px;
		padding-top: 48px;
		padding-bottom: 40px;
	}
	.foot-logo {
		display: inline-block;
		margin-bottom: 14px;
	}
	.foot-logo img {
		display: block;
		height: 48px;
		width: auto;
	}
	.tagline {
		color: #eef0f7;
		max-width: 38ch;
		margin: 0 0 10px;
	}
	.note {
		margin: 0;
		font-size: 0.88rem;
		color: #9aa1ba;
	}
	.col h2 {
		font-family: var(--display);
		font-size: 1.05rem;
		color: #fff;
		margin: 6px 0 12px;
	}
	.col ul {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	.foot a {
		color: #c3c8da;
		font-weight: 500;
	}
	.foot a:hover {
		color: #fff;
	}
	.foot a:focus-visible {
		outline-color: #fff;
	}
	.legal {
		display: flex;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 8px 20px;
		padding-top: 18px;
		padding-bottom: 26px;
		position: relative;
	}
	/* the divider lines up with the content, not the gutters */
	.legal::before {
		content: '';
		position: absolute;
		top: 0;
		left: var(--gutter);
		right: var(--gutter);
		border-top: 1px solid #2e3447;
		font-size: 0.85rem;
		color: #9aa1ba;
	}
	@media (max-width: 760px) {
		.foot-grid {
			grid-template-columns: 1fr 1fr;
			gap: 28px 20px;
			padding-top: 36px;
		}
		.about {
			grid-column: 1 / -1;
		}
	}
</style>
