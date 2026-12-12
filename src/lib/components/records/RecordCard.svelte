<script lang="ts">
	import ChartFrame from '$components/ChartFrame.svelte';
	import ColumnChart from '$components/ColumnChart.svelte';
	import MagnitudeBar from '$components/MagnitudeBar.svelte';
	import { ago, date, dateTime, num } from '$lib/format';
	import { forumHref, postHref, projectHref, studioHref, topicHref, userHref } from '$lib/links';
	import type { RecordItem, RecordOut } from '$lib/wrapped';

	let { record }: { record: RecordOut } = $props();
	const r = $derived(record);
	const max = $derived(Math.max(0, ...r.items.map((i) => i.value ?? 0)));
	const thisYear = new Date().getUTCFullYear();
	let series = $state<'items' | string>('items');
	const extra = $derived(r.series ? Object.keys(r.series) : []);
	const shown = $derived(series === 'items' ? r.items : (r.series?.[series] ?? r.items));

	// Rankings where smaller is the point: bars would draw the eye to the wrong end.
	const NO_BARS = new Set(['loneliest_countries']);
	const SERIES_NAMES: Record<string, [string, string]> = {
		weekdays: ['By hour', 'By weekday'],
		excluding_untitled: ['All titles', 'Without “Untitled”']
	};

	function primary(i: RecordItem): string | undefined {
		if (i.post_id && r.key === 'longest_posts') return postHref(i.post_id);
		if (i.topic_id) return topicHref(i.topic_id);
		if (i.project_id) return projectHref(i.project_id);
		if (i.studio_id) return studioHref(i.studio_id);
		if (i.user?.username) return userHref(i.user.username);
		return undefined;
	}
	const byUser = (i: RecordItem) =>
		i.user?.username && (i.project_id || i.studio_id || i.topic_id || i.post_id) && i.label !== i.user.username
			? i.user.username
			: undefined;
	function value(i: RecordItem) {
		if (i.value == null) return i.at ? date(i.at) : '';
		const u = r.unit ?? '';
		if (u.startsWith('%')) return `${i.value}%`;
		if (u === 'loves per 100 views') return `${i.value}`;
		return num(i.value);
	}
	const unitLabel = $derived(r.unit?.startsWith('%') ? r.unit.slice(2) : r.unit);
	const columns = $derived(
		shown.map((i) => ({
			// Hours "00:00" -> "00", weekdays "Monday" -> "Mon"; years as they are.
			label: r.key === 'forum_clock' ? i.label.slice(0, series === 'items' ? 2 : 3) : i.label,
			long: r.key === 'forum_clock' && series === 'items' ? `${i.label}–${i.label.slice(0, 2)}:59 UTC` : i.label,
			value: i.value ?? 0,
			partial: r.key === 'forum_user_year_counts' && i.label === String(thisYear)
		}))
	);
	const chartTitle = $derived(
		r.key === 'forum_clock'
			? series === 'items'
				? 'Posts by hour of day (UTC)'
				: 'Posts by day of the week (UTC)'
			: r.key === 'forum_user_year_counts'
				? 'People who posted, by year'
				: r.title
	);
	// Dates sent as labels (e.g. signup days) read better formatted.
	const labelOf = (i: RecordItem) => (i.at && i.label === i.at ? date(i.at) : i.label);
	const headlineValue = $derived(
		r.headline ? (typeof r.headline.value === 'number' ? num(r.headline.value) : r.headline.value) : ''
	);
</script>

<section data-cat="stats" class="box rec" class:wide={r.kind === 'columns'} id={r.key}>
	<div class="box-head">
		<h3>{r.title}</h3>
		<span class="muted small" title={`Computed ${dateTime(r.computed_at)}`}>updated {ago(r.computed_at)}</span>
	</div>
	<div class="box-body">
		<p class="desc">{r.description}</p>
		{#if r.headline}
			<p class="headline">
				<span class="hv num">{headlineValue}</span>
				<span class="hl">{r.headline.label}</span>
			</p>
			{#if r.headline.versus != null}
				<p class="headline vs">
					<span class="hv num">{num(r.headline.versus)}</span>
					<span class="hl">{r.headline.versus_label}</span>
				</p>
				{#if r.headline.total}<p class="muted small">Out of {num(r.headline.total)} people who have posted.</p>{/if}
			{/if}
		{/if}

		{#if extra.length}
			<div class="seg" role="group" aria-label="{r.title}: show">
				<button type="button" aria-pressed={series === 'items'} onclick={() => (series = 'items')}>{SERIES_NAMES[extra[0]]?.[0] ?? 'All'}</button>
				{#each extra as k (k)}
					<button type="button" aria-pressed={series === k} onclick={() => (series = k)}>{SERIES_NAMES[k]?.[1] ?? k}</button>
				{/each}
			</div>
		{/if}

		{#if r.kind === 'columns'}
			<ChartFrame title={chartTitle}>
				{#snippet children(view)}
					<ColumnChart data={columns} {view} valueName={unitLabel ? unitLabel[0].toUpperCase() + unitLabel.slice(1) : 'Count'} labelHeader={r.key === 'forum_clock' ? (series === 'items' ? 'Hour (UTC)' : 'Weekday') : 'Year'} height={200} />
				{/snippet}
			</ChartFrame>
		{:else if shown.length}
			<ol class="items" class:examples={r.kind === 'stat'}>
				{#each shown as i, n (n)}
					{@const href = primary(i)}
					{@const by = byUser(i)}
					<li>
						{#if r.kind !== 'stat'}<span class="pos num">{n + 1}</span>{/if}
						<span class="what">
							<span class="lab">{#if href}<a {href}>{labelOf(i)}</a>{:else}{labelOf(i)}{/if}</span>
							{#if by || i.detail}
								<span class="sub muted small">
									{#if by}by <a href={userHref(by)}>{by}</a>{/if}{#if by && i.detail}{' · '}{/if}{#if i.detail}{#if i.forum_id && r.key === 'most_loyal'}<a href={forumHref(i.forum_id)}>{i.detail}</a>{:else}{i.detail}{/if}{/if}
									{#if i.post_id && i.last_post_id}· <a href={postHref(i.post_id)}>first post</a> · <a href={postHref(i.last_post_id)}>latest</a>{/if}
								</span>
							{/if}
						</span>
						{#if i.value != null || i.at}
							<span class="val num">{value(i)}</span>
						{/if}
						{#if i.value != null && r.kind === 'ranking' && max > 0 && !NO_BARS.has(r.key)}
							<span class="bar"><MagnitudeBar value={i.value} {max} /></span>
						{/if}
					</li>
				{/each}
			</ol>
			{#if unitLabel && r.kind === 'ranking'}<p class="muted small unit">Values: {unitLabel}.</p>{/if}
		{:else}
			<p class="muted">Nothing to show yet.</p>
		{/if}
		{#if r.caveat}<p class="caveat small"><span class="badge warn">Note</span> {r.caveat}</p>{/if}
	</div>
</section>

<style>
	.rec {
		margin: 0;
		display: flex;
		flex-direction: column;
	}
	.rec.wide {
		grid-column: 1 / -1;
	}
	.box-head h3 {
		font-size: 1rem;
	}
	.desc {
		color: var(--ink-2);
		font-size: 0.9rem;
	}
	.headline {
		display: flex;
		align-items: baseline;
		flex-wrap: wrap;
		gap: 4px 10px;
		margin: 4px 0 6px;
	}
	.hv {
		font-size: 2.4rem;
		font-weight: 800;
		line-height: 1.05;
		letter-spacing: -0.01em;
	}
	.vs .hv {
		font-size: 1.6rem;
	}
	.hl {
		font-weight: 700;
		color: var(--ink-2);
	}
	.seg {
		margin: 0 0 10px;
	}
	.items {
		list-style: none;
		padding: 0;
		margin: 0;
	}
	.items li {
		display: grid;
		grid-template-columns: 1.6em minmax(0, 1fr) auto;
		grid-template-areas: 'pos what val' '. bar bar';
		column-gap: 8px;
		align-items: baseline;
		padding: 6px 0;
		border-bottom: 1px solid var(--border);
	}
	.items li:last-child {
		border-bottom: 0;
	}
	.items.examples li {
		grid-template-columns: minmax(0, 1fr) auto;
		grid-template-areas: 'what val';
	}
	.pos {
		grid-area: pos;
		color: var(--muted);
		font-size: 0.85rem;
		font-weight: 700;
	}
	.what {
		grid-area: what;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}
	.lab {
		font-weight: 700;
		overflow-wrap: anywhere;
	}
	.sub {
		overflow-wrap: anywhere;
	}
	.val {
		grid-area: val;
		font-weight: 700;
		white-space: nowrap;
		font-size: 0.9rem;
	}
	.bar {
		grid-area: bar;
		padding-top: 4px;
	}
	.unit {
		margin: 6px 0 0;
	}
	.caveat {
		margin: 10px 0 0;
		color: var(--ink-2);
	}
</style>
