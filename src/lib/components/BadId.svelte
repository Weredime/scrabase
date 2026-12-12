<script lang="ts">
	import { homeHref } from '$lib/links';
	let { what }: { what: string } = $props();
</script>

<section class="box">
	<div class="box-body center">
		<h1>That isn't a {what} ID</h1>
		<p class="muted">{what[0].toUpperCase() + what.slice(1)} IDs are whole numbers, like the one in a scratch.mit.edu link.</p>
		<a class="btn" href={homeHref()}>Back to Scrabase home</a>
	</div>
</section>

<style>
	.center {
		text-align: center;
		padding: 40px 18px;
	}
</style>
