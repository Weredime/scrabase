<script lang="ts">
	import Avatar from '$components/Avatar.svelte';
	import MetaBadges from '$components/MetaBadges.svelte';
	import UserLink from '$components/UserLink.svelte';
	import { avatarOf, dateTime, plural } from '$lib/format';
	import { postHref, scratchPost, userHref } from '$lib/links';
	import { sanitizeHtml } from '$lib/sanitize';
	import type { Post } from '$lib/types';

	let { post, revisionsLink = true }: { post: Post; revisionsLink?: boolean } = $props();
	const html = $derived(sanitizeHtml(post.content_html));
</script>

<article data-cat="forums" class="box post" id="p{post.id}">
	<header class="box-head">
		<span class="when">
			<a href={postHref(post.id)} class="pos">#{post.position ?? '?'}</a>
			<time datetime={post.posted_at}>{dateTime(post.posted_at)}</time>
			<MetaBadges meta={post._meta} />
		</span>
		<span class="acts small">
			{#if revisionsLink}<a href={postHref(post.id)}>Revisions</a>{/if}
			<a href={scratchPost(post.id)} target="_blank" rel="noopener noreferrer">On Scratch ↗</a>
		</span>
	</header>
	<div class="cols">
		<aside class="author">
			<strong class="name"><UserLink user={post.author} tab="forum" /></strong>
			{#if post.author?.username}
				<a href={userHref(post.author.username, 'forum')} tabindex="-1" aria-hidden="true" class="av">
					<Avatar src={avatarOf(post.author, 90)} name={post.author.username} size={90} decorative />
				</a>
			{/if}
			{#if post.poster?.status || post.poster?.posts != null}
				<span class="poster">
					{#if post.poster.status}<span>{post.poster.status}</span>{/if}
					{#if post.poster.posts != null}<span>{plural(post.poster.posts, 'post')}</span>{/if}
				</span>
			{/if}
		</aside>
		<div class="content">
			{#if html}
				<div class="post-html">{@html html}</div>
			{:else if post.content_text}
				<p class="prewrap">{post.content_text}</p>
			{:else}
				<p class="muted">We haven't archived this post's text yet.</p>
			{/if}
			{#if post.last_edit}
				<p class="edit muted small">
					Last edited by {post.last_edit.editor ?? 'someone'} ({dateTime(post.last_edit.edited_at)})
				</p>
			{/if}
		</div>
	</div>
</article>

<style>
	.post {
		margin-bottom: 14px;
	}
	.when {
		display: flex;
		align-items: center;
		gap: 10px;
		flex-wrap: wrap;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.pos {
		font-weight: 700;
	}
	.acts {
		display: flex;
		gap: 14px;
	}
	.cols {
		display: grid;
		/* Wide enough for a 20-character username on one line. */
		grid-template-columns: 200px minmax(0, 1fr);
	}
	.author {
		padding: 16px 18px;
		border-right: 1px solid var(--border);
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 8px;
		font-size: 0.9rem;
		min-width: 0;
	}
	.poster {
		display: flex;
		flex-direction: column;
		color: var(--ink-2);
		line-height: 1.4;
	}
	.name {
		display: block;
		max-width: 100%;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.content {
		padding: 16px 18px;
		min-width: 0;
	}
	.edit {
		margin: 14px 0 0;
		font-style: italic;
	}
	@media (max-width: 600px) {
		.cols {
			grid-template-columns: minmax(0, 1fr);
		}
		.author {
			flex-direction: row;
			border-right: 0;
			border-bottom: 1px solid var(--border);
			padding: 10px 14px;
			text-align: left;
		}
		.author {
			align-items: center;
			flex-wrap: wrap;
		}
		.author .av {
			order: -1;
		}
		.poster {
			flex-direction: row;
			gap: 8px;
			font-size: 0.82rem;
		}
		.author :global(.av) {
			width: 32px !important;
			height: 32px !important;
		}
		.content {
			padding: 14px;
		}
	}
</style>
