<script lang="ts">
	import { userHref } from '$lib/links';
	import type { UserSummary } from '$lib/types';
	import Avatar from './Avatar.svelte';

	let { user, note }: { user: UserSummary; note?: string } = $props();
</script>

<article class="card">
	<a href={userHref(user.username)} class="av" tabindex="-1" aria-hidden="true">
		<Avatar src={user.avatar_url} name={user.username} size={72} decorative />
	</a>
	<h3 class="name"><a href={userHref(user.username)}>{user.username}</a></h3>
	{#if note || user.country}<p class="meta muted">{note ?? user.country}</p>{/if}
	{#if user._meta.deleted}<span class="badge warn">Deleted</span>{/if}
</article>

<style>
	.card {
		text-align: center;
		min-width: 0;
	}
	.av {
		display: inline-block;
	}
	.name {
		font-size: 0.85rem;
		margin: 6px 0 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.meta {
		font-size: 0.75rem;
		margin: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
</style>
