<script lang="ts">
	import { ago, avatarOf, dateTime } from '$lib/format';
	import { projectHref, scratchComment, studioHref, userHref } from '$lib/links';
	import type { Comment } from '$lib/types';
	import Avatar from './Avatar.svelte';
	import MetaBadges from './MetaBadges.svelte';
	import Replies from './Replies.svelte';
	import RichText from './RichText.svelte';
	import UserLink from './UserLink.svelte';

	// `where` shows what the comment was posted on (for a user's own comments).
	let { comment, reply = false, where = false }: { comment: Comment; reply?: boolean; where?: boolean } = $props();
	const target = $derived.by(() => {
		const { type, id, name } = comment.on;
		if (type === 'project') return { href: projectHref(id), label: name ?? `project ${id}` };
		if (type === 'studio') return { href: studioHref(id), label: name ?? `studio ${id}` };
		return name ? { href: userHref(name), label: `${name}'s profile` } : { href: null, label: 'a profile' };
	});
	let open = $state(false);
	const n = $derived(comment.reply_count ?? 0);
</script>

<div class="c" class:reply id="comment-{comment.id}">
	{#if comment.author?.username}
		<a href={userHref(comment.author.username)} tabindex="-1" aria-hidden="true">
			<Avatar src={avatarOf(comment.author)} name={comment.author.username} size={reply ? 32 : 40} decorative />
		</a>
	{:else}
		<Avatar src="" name="?" size={reply ? 32 : 40} decorative />
	{/if}
	<div class="body">
		<p class="head">
			<strong><UserLink user={comment.author} /></strong>
			{#if where}<span class="muted small"
					>on {#if target.href}<a href={target.href}>{target.label}</a>{:else}{target.label}{/if}</span
				>{/if}
			{#if comment.reply_to?.username}<span class="muted small">replying to <UserLink user={comment.reply_to} /></span>{/if}
			<time class="muted small" datetime={comment.created_at} title={dateTime(comment.created_at)}
				>{ago(comment.created_at)}</time
			>
			<MetaBadges meta={comment._meta} />
			{#if scratchComment(comment)}<a class="small onscratch" href={scratchComment(comment)} rel="noopener"
					>On Scratch ↗</a
				>{/if}
		</p>
		{#if comment.content}<RichText text={comment.content} clamp={600} />{:else}<p class="muted small">
				(no text archived)
			</p>{/if}
		{#if !reply && n > 0}
			<button class="toggle" type="button" aria-expanded={open} onclick={() => (open = !open)}>
				{open ? 'Hide replies' : `Show ${n} ${n === 1 ? 'reply' : 'replies'}`}
			</button>
			{#if open}<Replies id={comment.id} />{/if}
		{/if}
	</div>
</div>

<style>
	.onscratch {
		margin-left: auto;
	}
	.c {
		display: flex;
		gap: 12px;
		align-items: flex-start;
	}
	.c.reply {
		gap: 10px;
	}
	.body {
		min-width: 0;
		flex: 1;
	}
	.head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 4px 10px;
		margin: 0 0 2px;
	}
	.toggle {
		border: 0;
		background: none;
		padding: 6px 0 0;
		color: var(--link);
		font: inherit;
		font-weight: 700;
		font-size: 0.85rem;
		cursor: pointer;
	}
</style>
