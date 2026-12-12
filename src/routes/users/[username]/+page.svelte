<script lang="ts">
	import { page } from '$app/state';
	import UserProfile from '$components/user/UserProfile.svelte';

	const username = $derived(decodeURIComponent(page.params.username ?? ''));
	const tab = $derived(page.url.searchParams.get('tab') ?? 'projects');
</script>

{#key username.toLowerCase()}
	<UserProfile {username} {tab} />
{/key}
