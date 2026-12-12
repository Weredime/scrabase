<script lang="ts">
	import { page } from '$app/state';
	import { homeHref } from '$lib/links';
</script>

<svelte:head><title>{page.status === 404 ? 'Not found' : 'Error'} · Scrabase</title></svelte:head>

<section class="box">
	<div class="box-body center">
		<h1>{page.status === 404 ? "There's no page here" : 'Something went wrong'}</h1>
		<p class="muted">
			{page.status === 404
				? 'The address may be mistyped, or the page may have moved.'
				: (page.error?.message ?? 'An unexpected error happened.')}
		</p>
		<a class="btn" href={homeHref()}>Back to Scrabase home</a>
	</div>
</section>

<style>
	.center {
		text-align: center;
		padding: 48px 18px;
	}
</style>
