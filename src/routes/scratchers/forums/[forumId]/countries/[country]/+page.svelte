<script lang="ts">
	import { page } from '$app/state';
	import LeaderboardPage from '$components/forum/LeaderboardPage.svelte';
</script>

<LeaderboardPage forum={page.params.forumId ?? ''} country={decodeURIComponent(page.params.country ?? '')} />
