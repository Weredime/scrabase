<script lang="ts">
	import { userHref } from '$lib/links';
	import type { UserRef } from '$lib/types';
	let { user, tab }: { user: UserRef | null | undefined; tab?: string } = $props();
</script>

{#if user?.username}<a href={userHref(user.username, tab)}>{user.username}</a>{:else}<span class="muted"
		>{user?.id ? `user #${user.id}` : 'unknown user'}</span
	>{/if}
