<script lang="ts">
	import { num } from '$lib/format';
	let {
		tabs,
		current,
		href,
		label
	}: {
		tabs: { id: string; label: string; count?: number | null }[];
		current: string;
		href: (id: string) => string;
		label: string;
	} = $props();

	let nav: HTMLElement | undefined = $state();
	// Keep the selected tab visible when the row scrolls sideways on phones.
	$effect(() => {
		void current;
		const el = nav?.querySelector<HTMLElement>('[aria-current="page"]');
		if (nav && el && nav.scrollWidth > nav.clientWidth) {
			nav.scrollLeft = Math.max(0, el.offsetLeft - (nav.clientWidth - el.offsetWidth) / 2);
		}
	});
</script>

<nav class="tabs" aria-label={label} bind:this={nav}>
	<ul>
		{#each tabs as t (t.id)}
			<li>
				<a
					href={href(t.id)}
					aria-current={t.id === current ? 'page' : undefined}
					data-sveltekit-noscroll
					data-sveltekit-replacestate>{t.label}{#if t.count != null}<span class="count">&nbsp;({num(t.count)})</span>{/if}</a
				>
			</li>
		{/each}
	</ul>
</nav>

<style>
	.tabs {
		position: relative;
		overflow-x: auto;
		margin: 8px 0 20px;
		scrollbar-width: thin;
		-webkit-overflow-scrolling: touch;
	}
	ul {
		display: flex;
		gap: 8px;
		list-style: none;
		margin: 0;
		padding: 2px 2px 6px;
		width: max-content;
	}
	a {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 7px 18px;
		border-radius: 999px;
		color: var(--ink-2);
		font-family: var(--display);
		font-weight: 600;
		font-size: 1rem;
		background: var(--surface);
		border: 2px solid var(--border);
		border-bottom-width: 4px;
		white-space: nowrap;
		transition: transform 0.12s, border-color 0.15s;
	}
	a:hover {
		text-decoration: none;
		border-color: var(--border-strong);
		transform: translateY(-1px);
	}
	a[aria-current='page'] {
		background: var(--brand);
		border-color: var(--brand);
		border-bottom-color: var(--brand-edge);
		color: var(--on-brand);
	}
	.count {
		font-weight: 600;
		opacity: 0.8;
	}
</style>
