<script lang="ts">
	import { LEGAL } from '$lib/legal';
	import { resolve } from '$app/paths';
</script>

<svelte:head><title>Terms · Scrabase</title></svelte:head>

<article class="legal">
	<h1>Terms of use</h1>
	<p class="muted">Effective {LEGAL.effective}</p>

	<p>
		These terms apply to the Scrabase website and API at scrabase.weredime.dev, run by {LEGAL.company} (company
		number {LEGAL.companyNumber}, registered office {LEGAL.registeredOffice}). By using Scrabase you agree to them.
	</p>

	<h2>About Scrabase</h2>
	<p>
		Scrabase is an independent archive of public activity on Scratch. It is not affiliated with, endorsed by or run
		by the Scratch Foundation. "Scratch" is a trademark of the Scratch Foundation.
	</p>

	<h2>Scratch's terms apply</h2>
	<p>
		Everything on Scrabase comes from Scratch, so any use of Scrabase, its API or its data must also follow the
		<a href="https://mitscratch.freshdesk.com/en/support/solutions/articles/4000219182-scratch-terms-of-service">Scratch Terms of Use</a>. If something is allowed by these terms but not by Scratch's, you may
		not do it.
	</p>

	<h2>No AI</h2>
	<p>You may not use Scrabase, its API or any of its data with artificial intelligence. This includes:</p>
	<ul>
		<li>training, fine-tuning or evaluating AI or machine learning models</li>
		<li>building or adding to datasets for AI</li>
		<li>putting content from Scrabase into chatbots, large language models or other generative AI tools</li>
		<li>letting AI agents or AI-powered tools access the website or API</li>
	</ul>

	<h2>Using the website and API</h2>
	<p>The website and API are free to use. When you use them, you agree not to:</p>
	<ul>
		<li>use the data to harass, bully, threaten, stalk or expose anyone, or to contact children</li>
		<li>combine the data with other information to identify Scratch users in real life</li>
		<li>
			get around rate limits, overload the service, or copy the whole archive in bulk (contact us if you need large
			amounts of data)
		</li>
		<li>present your own site or tool as Scrabase, or as official Scratch, or suggest we endorse it</li>
		<li>break any law, or the rights of the people whose content appears here</li>
	</ul>
	<p>We may limit or block access for anyone who breaks these terms.</p>

	<h2>Content on Scrabase</h2>
	<p>
		Projects, comments, forum posts and other content in the archive belong to the people who created them. Scratch
		community content is shared under the
		<a href="https://creativecommons.org/licenses/by-sa/2.0/">Creative Commons Attribution-ShareAlike 2.0</a>
		licence. If you reuse it, you must follow that licence, including crediting the original author.
	</p>
	<p>
		The Scrabase website, its code and its statistics are ours. You may use and share the statistics and API
		results, with a credit to Scrabase.
	</p>

	<h2>Removal requests</h2>
	<p>
		If something here is yours and you want it removed, or you think content breaks the law or someone's rights,
		email <a href="mailto:{LEGAL.email}">{LEGAL.email}</a>. See our
		<a href={resolve('/privacy')}>privacy notice</a> for how we handle personal information.
	</p>

	<h2>No guarantees</h2>
	<p>
		Scrabase is provided as it is. The archive is collected automatically, so it may be incomplete, out of date or
		wrong, and the service may change, be unavailable or stop altogether. Don't rely on it for anything important.
	</p>

	<h2>Liability</h2>
	<p>
		As far as the law allows, we aren't liable for any loss that comes from using Scrabase or relying on its data.
		Nothing in these terms limits liability that can't legally be limited, such as for death or personal injury
		caused by negligence, or for fraud.
	</p>

	<h2>Changes and law</h2>
	<p>
		We may update these terms; the date at the top shows when they last changed, and continuing to use Scrabase
		means you accept the new version. These terms are governed by the law of England and Wales.
	</p>

	<h2>Contact</h2>
	<p><a href="mailto:{LEGAL.email}">{LEGAL.email}</a></p>
</article>

<style>
	.legal {
		max-width: 760px;
	}
	.legal h2 {
		margin-top: 28px;
		font-size: 1.2rem;
	}
</style>
