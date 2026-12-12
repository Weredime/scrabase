<script lang="ts">
	import { ApiError } from '$lib/api';
	import type { Snippet } from 'svelte';

	let {
		error,
		retry,
		what = 'this',
		notFound
	}: {
		error: unknown;
		retry?: () => void;
		what?: string;
		notFound?: Snippet;
	} = $props();
	const is404 = $derived(error instanceof ApiError && error.notFound);
	const msg = $derived(error instanceof Error ? error.message : String(error));
</script>

<div class="state" role="alert">
	{#if is404}
		<p class="title">We couldn't find {what}.</p>
		{#if notFound}{@render notFound()}{:else}
			<p class="muted">It may not be archived yet, or the link may be wrong.</p>
		{/if}
	{:else}
		<p class="title">Something went wrong loading {what}.</p>
		<p class="muted">{msg}</p>
		{#if retry}<button class="btn" type="button" onclick={retry}>Try again</button>{/if}
	{/if}
</div>

<style>
	.state {
		padding: 22px 8px;
		text-align: center;
	}
	.title {
		font-weight: 700;
		font-size: 1.05rem;
		margin-bottom: 4px;
	}
</style>
