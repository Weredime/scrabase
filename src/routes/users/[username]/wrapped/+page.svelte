<script lang="ts">
	// /users/[username]/wrapped: send them to the latest year they were active.
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import ErrorState from '$components/ErrorState.svelte';
	import Skeleton from '$components/Skeleton.svelte';
	import { wrappedHref } from '$lib/links';
	import { get } from '$lib/resource.svelte';
	import type { WrappedYears } from '$lib/wrapped';

	const username = decodeURIComponent(page.params.username ?? '');
	const years = get<WrappedYears>(`/users/${encodeURIComponent(username)}/wrapped/years`);

	$effect(() => {
		const d = years.data;
		if (!d) return;
		const latest = d.years[0]?.year ?? new Date().getUTCFullYear();
		goto(wrappedHref(d.user.username, latest) + page.url.search, { replaceState: true });
	});
</script>

<svelte:head><title>{username} · Scratch Wrapped · Scrabase</title></svelte:head>

{#if years.error}
	<section class="box"><div class="box-body">
		<ErrorState error={years.error} retry={years.retry} what={`a user called “${username}”`} />
	</div></section>
{:else}
	<section class="box"><div class="box-body"><Skeleton count={4} /></div></section>
{/if}
