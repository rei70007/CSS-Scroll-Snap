<script>
	import '../app.css'; // globale Styles für alle Seiten

	let { children } = $props();
</script>

<header>
	<a href="/" class="logo">GTA · Fanseite</a>
</header>

<main>
	{@render children()}
</main>

<footer>
	<p>Gebaut mit SvelteKit und CSS Scroll Snap nur für den besten Lehrer Paul Opitz</p>
</footer>

<style>
	header,
	footer {
		padding: 1.25rem 1rem;
		text-align: center;
	}

	.logo {
		color: var(--text);
		text-decoration: none;
		font-weight: 700;
		letter-spacing: 0.2em;
		text-transform: uppercase;
		font-size: 0.85rem;
	}

	main {
		padding: 1rem;
	}

	footer p {
		color: var(--muted);
		font-size: 0.85rem;
		margin: 0.25rem 0;
	}
</style>
