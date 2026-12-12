// Sanitise forum HTML (it comes from Scratch's own renderer) before {@html}.
// Allowlist-based: unknown elements are unwrapped (their text survives),
// dangerous ones are dropped with their contents, and only a few attributes
// survive. Links to scratch.mit.edu pages we archive are rewritten in-app.
import { postHref, projectHref, studioHref, topicHref, userHref } from './links';

const DROP = new Set([
	'script', 'style', 'iframe', 'object', 'embed', 'form', 'input', 'button', 'textarea',
	'select', 'link', 'meta', 'base', 'svg', 'math', 'noscript', 'template', 'frame', 'frameset',
	'video', 'audio', 'source', 'applet'
]);
const ALLOW = new Set([
	'a', 'abbr', 'b', 'big', 'blockquote', 'br', 'code', 'del', 'div', 'em', 'h1', 'h2', 'h3',
	'h4', 'h5', 'h6', 'hr', 'i', 'img', 'ins', 'li', 'ol', 'p', 'pre', 's', 'small', 'span',
	'strike', 'strong', 'sub', 'sup', 'table', 'tbody', 'td', 'th', 'thead', 'tr', 'u', 'ul', 'cite',
	'dl', 'dt', 'dd'
]);
const SAFE_STYLE = /^(text-align\s*:\s*(left|right|center|justify)|color\s*:\s*(#[0-9a-f]{3,8}|[a-z]{3,20}))$/i;
const SAFE_CLASS = /^bb-[a-z0-9-]+$|^code$|^blocks$/;

function safeUrl(raw: string, img = false): string | null {
	let v = raw.trim();
	if (v.startsWith('//')) v = 'https:' + v;
	let u: URL;
	try {
		u = new URL(v, 'https://scratch.mit.edu/');
	} catch {
		return null;
	}
	if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
	if (img) return u.href;
	if (/(^|\.)scratch\.mit\.edu$/i.test(u.hostname)) {
		const p = u.pathname.split('/').filter(Boolean);
		if (p[0] === 'users' && p[1] && /^[\w-]{1,20}$/.test(p[1])) return userHref(p[1]);
		if (p[0] === 'projects' && /^\d+$/.test(p[1] ?? '')) return projectHref(p[1]);
		if (p[0] === 'studios' && /^\d+$/.test(p[1] ?? '')) return studioHref(p[1]);
		if (p[0] === 'discuss' && p[1] === 'topic' && /^\d+$/.test(p[2] ?? '')) return topicHref(p[2]);
		if (p[0] === 'discuss' && p[1] === 'post' && /^\d+$/.test(p[2] ?? '')) return postHref(p[2]);
	}
	return u.href;
}

function clean(node: Node, doc: Document) {
	for (const child of Array.from(node.childNodes)) {
		if (child.nodeType === Node.COMMENT_NODE) {
			child.remove();
			continue;
		}
		if (child.nodeType !== Node.ELEMENT_NODE) continue;
		const el = child as Element;
		const tag = el.tagName.toLowerCase();
		if (DROP.has(tag)) {
			el.remove();
			continue;
		}
		clean(el, doc);
		if (!ALLOW.has(tag)) {
			el.replaceWith(...Array.from(el.childNodes));
			continue;
		}
		for (const attr of Array.from(el.attributes)) {
			const name = attr.name.toLowerCase();
			const keep =
				(name === 'href' && tag === 'a') ||
				(name === 'src' && tag === 'img') ||
				name === 'alt' ||
				name === 'title' ||
				name === 'class' ||
				name === 'style';
			if (!keep) el.removeAttribute(attr.name);
		}
		if (el.hasAttribute('class')) {
			const cls = (el.getAttribute('class') ?? '').split(/\s+/).filter((c) => SAFE_CLASS.test(c));
			if (cls.length) el.setAttribute('class', cls.join(' '));
			else el.removeAttribute('class');
		}
		if (el.hasAttribute('style')) {
			const ok = (el.getAttribute('style') ?? '')
				.split(';')
				.map((d) => d.trim())
				.filter((d) => SAFE_STYLE.test(d));
			if (ok.length) el.setAttribute('style', ok.join('; '));
			else el.removeAttribute('style');
		}
		if (tag === 'a') {
			const href = safeUrl(el.getAttribute('href') ?? '');
			if (!href) el.removeAttribute('href');
			else {
				el.setAttribute('href', href);
				if (/^https?:/.test(href)) {
					el.setAttribute('rel', 'nofollow noopener noreferrer');
					el.setAttribute('target', '_blank');
				}
			}
		}
		if (tag === 'img') {
			const src = safeUrl(el.getAttribute('src') ?? '', true);
			if (!src) {
				el.remove();
				continue;
			}
			el.setAttribute('src', src);
			el.setAttribute('loading', 'lazy');
			el.setAttribute('referrerpolicy', 'no-referrer');
			if (!el.hasAttribute('alt')) {
				const smiley = /smilies\/(\w+)\./.exec(src);
				el.setAttribute('alt', smiley ? `:${smiley[1]}:` : 'Image from the post');
			}
		}
	}
}

export function sanitizeHtml(html: string | null | undefined): string {
	if (!html) return '';
	const doc = new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html');
	clean(doc.body, doc);
	return doc.body.innerHTML;
}
