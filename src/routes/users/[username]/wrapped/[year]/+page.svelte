<script lang="ts">
	import { page } from '$app/state';
	import WrappedView from '$components/wrapped/WrappedView.svelte';

	const username = $derived(decodeURIComponent(page.params.username ?? ''));
	const year = $derived(Number(page.params.year));
</script>

{#if Number.isInteger(year) && year >= 2005 && year <= 2100}
	{#key `${username.toLowerCase()}/${year}`}
		<WrappedView {username} {year} />
	{/key}
{:else}
	<section class="box"><div class="box-body">
		<p><strong>“{page.params.year}” isn't a year.</strong></p>
		<p class="muted">Wrapped pages look like /users/{username}/wrapped/2025.</p>
	</div></section>
{/if}
