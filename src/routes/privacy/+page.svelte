<script lang="ts">
	import { LEGAL } from '$lib/legal';
	import { resolve } from '$app/paths';
</script>

<svelte:head><title>Privacy · Scrabase</title></svelte:head>

<article class="legal">
	<h1>Privacy notice</h1>
	<p class="muted">Effective {LEGAL.effective}</p>

	<h2>Who we are</h2>
	<p>
		Scrabase is run by {LEGAL.company} (company number {LEGAL.companyNumber}, registered office
		{LEGAL.registeredOffice}), which is the data controller for the personal data described here. We are
		registered with the UK Information Commissioner's Office (ICO) under number {LEGAL.icoNumber}. Contact us
		about anything in this notice at <a href="mailto:{LEGAL.email}">{LEGAL.email}</a>.
	</p>
	<p>
		Scrabase is an independent project. It is not affiliated with, endorsed by or run by the Scratch Foundation.
	</p>

	<h2>What Scrabase does</h2>
	<p>
		Scrabase is an archive of public activity on <a href="https://scratch.mit.edu">Scratch</a>. It collects
		information that Scratch shows publicly, keeps a history of how it changes, and publishes it through this
		website and a free API, along with statistics such as post counts, leaderboards and yearly summaries.
	</p>

	<h2>Information about Scratch users</h2>
	<p>We collect only what Scratch makes publicly visible, from scratch.mit.edu and api.scratch.mit.edu:</p>
	<ul>
		<li>your username, user ID, avatar, join date, country, "About me", "What I'm working on" and featured project</li>
		<li>
			information about projects you share: titles, notes, instructions, dates and counts such as views and loves
			(not the project files themselves)
		</li>
		<li>studios you run, curate or follow, accounts you follow and who follows you, and projects you favourite</li>
		<li>comments on projects, studios and profiles, and your posts and topics in the discussion forums</li>
		<li>whether your account still exists on Scratch</li>
	</ul>
	<p>
		We never collect passwords, email addresses, private messages or anything that isn't publicly visible on
		Scratch. From this we work out statistics, such as how many forum posts you have made and your rank.
	</p>
	<p>
		<strong>History.</strong> We keep earlier versions of this information when it changes, including posts,
		comments and profile text that were later edited or deleted on Scratch. You can ask us to remove this (see
		"Your rights").
	</p>

	<h2>Why we use it, and our legal basis</h2>
	<p>
		We process this information on the basis of our <strong>legitimate interests</strong> (UK GDPR Article
		6(1)(f)): preserving the history of the Scratch community, providing statistics and research data about it,
		and helping people find past discussions. We have weighed these interests against your rights, taking into
		account that the information is already public, that many Scratch users are children, and that you can
		object at any time. Our assessment is available on request.
	</p>
	<p>
		Because we don't collect this information from you directly, we can't tell each person individually; this
		public notice is how we tell you about it.
	</p>

	<h2>Children</h2>
	<p>
		Many Scratch users are children. We collect only what Scratch already shows publicly, we don't collect anything
		to identify anyone beyond their Scratch account, and we don't use the data for advertising or profiling.
		Children, or a parent or guardian on their behalf, can ask us to remove their information.
	</p>

	<h2>Information about visitors to this website</h2>
	<ul>
		<li>
			Our web server records each request (IP address, browser user agent, the page requested and the time) to keep
			the service running and secure. These logs are deleted after 14 days.
		</li>
		<li>
			We count visits with <a href="https://plausible.io/data-policy">Plausible Analytics</a>, which we host ourselves
			at analytics.miteflux.co.uk. It doesn't use cookies, doesn't store your IP address and doesn't follow you
			across sites: it records the page you visited, the site that referred you, and your browser, operating system,
			device type and country, and only as totals. We don't use advertising trackers.
		</li>
		<li>
			Some pages load content from other services, which receive your IP address when they do: images from
			Scratch's servers, and the project player from <a href="https://turbowarp.org">TurboWarp</a>. Their own
			privacy policies apply.
		</li>
	</ul>

	<h2>Who we share it with</h2>
	<p>
		The archive is public: anyone can view it on this website or through the API. We also use these service
		providers, who process data on our behalf:
	</p>
	<ul>
		<li>ServerExpress, which hosts our server in the Netherlands</li>
		<li>
			Cloudflare, which delivers the website and may process requests in countries outside the UK, including the
			United States, under appropriate safeguards
		</li>
	</ul>
	<p>We don't sell data to anyone.</p>

	<h2>How long we keep it</h2>
	<p>
		Archive information is kept for as long as Scrabase runs, because preserving history is its purpose, unless
		you ask us to remove it. Visitor logs are kept for 14 days.
	</p>

	<h2>Your rights</h2>
	<p>Under UK data protection law you can ask us to:</p>
	<ul>
		<li>tell you what information we hold about you and give you a copy</li>
		<li>correct information that is wrong</li>
		<li>delete your information, and stop collecting it in future</li>
		<li>restrict how we use it, or object to us using it</li>
	</ul>
	<p>
		Email <a href="mailto:{LEGAL.email}">{LEGAL.email}</a> with your Scratch username. To make sure the request
		really comes from the account owner, we may ask you to put a short code we send you in your Scratch profile for
		a few minutes. We'll reply within one month.
	</p>
	<p>
		If you're unhappy with how we handle your information, you can complain to the
		<a href="https://ico.org.uk/make-a-complaint/">Information Commissioner's Office</a>.
	</p>

	<h2>Changes</h2>
	<p>
		We'll update this notice if what we do changes, and change the date at the top. See also our
		<a href={resolve('/terms')}>terms of use</a>.
	</p>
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
