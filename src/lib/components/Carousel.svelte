<!--
  Carousel.svelte
  Wiederverwendbares Bilderkarussell – nur mit CSS Scroll Snap, ohne Bibliothek.
  - Einrasten:        scroll-snap-type + scroll-snap-align (siehe CSS unten)
  - Vor/Zurück:       scrollIntoView()
  - Aktives Foto:     IntersectionObserver
  - Barrierefreiheit: ARIA-Attribute, Tastatur, reduzierte Bewegung
-->
<script>
	import { onMount } from 'svelte';

	// Props: Liste der Fotos und Name des Karussells (wird von Screenreadern vorgelesen)
	let { photos = [], label = 'Foto-Karussell' } = $props();

	// Referenz auf den Scrollcontainer (wird über bind:this gesetzt)
	let track;

	// Referenzen auf alle Slides (bind:this={slides[i]})
	let slides = [];

	// Index des Fotos, das gerade in der Mitte ist ($state = reaktiv, UI aktualisiert sich)
	let active = $state(0);

	// true, wenn der Nutzer im Betriebssystem "Bewegung reduzieren" eingestellt hat
	function prefersReducedMotion() {
		return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	}

	// Scrollt zum Foto mit dem Index i
	function goTo(i) {
		// Index auf den gültigen Bereich begrenzen (0 bis letztes Foto)
		const index = Math.max(0, Math.min(photos.length - 1, i));

		slides[index]?.scrollIntoView({
			behavior: prefersReducedMotion() ? 'auto' : 'smooth', // springen statt gleiten bei reduzierter Bewegung
			block: 'nearest', // die Seite springt nicht nach oben oder unten
			inline: 'center' // Foto horizontal mittig ausrichten (passt zu scroll-snap-align: center)
		});
	}

	onMount(() => {
		// Meldet, welches Foto zu mindestens 60 % im Container sichtbar ist.
		// Besser als das scroll-Event, weil es nur bei echten Änderungen feuert.
		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) {
						active = Number(entry.target.dataset.index);
					}
				}
			},
			{ root: track, threshold: 0.6 }
		);

		for (const slide of slides) observer.observe(slide);

		// Aufräumen, wenn die Komponente entfernt wird
		return () => observer.disconnect();
	});
</script>

<!-- aria-roledescription: Screenreader sagen "Karussell" statt nur "Bereich" -->
<section class="carousel" aria-roledescription="carousel" aria-label={label}>
	<!-- tabindex="0" macht den Scrollbereich per Tastatur fokussierbar,
         dann kann man mit den Pfeiltasten scrollen (und es rastet trotzdem ein).
         Svelte warnt hier, weil ein div normalerweise nicht fokussierbar sein soll –
         bei einem scrollbaren Bereich ist das aber gewollt. -->
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div
		class="track"
		bind:this={track}
		tabindex="0"
		role="group"
		aria-label="Fotos, mit den Pfeiltasten scrollen"
	>
		{#each photos as photo, i (photo.src)}
			<div
				class="slide"
				bind:this={slides[i]}
				data-index={i}
				role="group"
				aria-roledescription="slide"
				aria-label="{i + 1} von {photos.length}: {photo.title}"
			>
				<!-- width/height verhindern, dass die Seite beim Laden springt -->
				<img
					src={photo.src}
					alt={photo.alt}
					width="1600"
					height="1067"
					loading={i === 0 ? 'eager' : 'lazy'}
					draggable="false"
				/>
				<p class="caption">{photo.title}</p>
			</div>
		{/each}
	</div>

	<div class="controls">
		<button
			type="button"
			class="arrow"
			onclick={() => goTo(active - 1)}
			disabled={active === 0}
			aria-label="Vorheriges Foto"
		>
			‹
		</button>

		<!-- Punkte: zeigen das aktive Foto und springen per Klick zu einem Foto -->
		<div class="dots">
			{#each photos as photo, i (photo.src)}
				<button
					type="button"
					class="dot"
					class:active={i === active}
					onclick={() => goTo(i)}
					aria-label="Zu Foto {i + 1}: {photo.title}"
					aria-current={i === active ? 'true' : undefined}
				></button>
			{/each}
		</div>

		<button
			type="button"
			class="arrow"
			onclick={() => goTo(active + 1)}
			disabled={active === photos.length - 1}
			aria-label="Nächstes Foto"
		>
			›
		</button>
	</div>

	<!-- aria-live: Screenreader lesen die Änderung automatisch vor -->
	<p class="counter" aria-live="polite">{active + 1} / {photos.length}</p>
</section>

<style>
	.carousel {
		/* Breite eines Fotos: am Handy 85 % der Bildschirmbreite, am Laptop max. 720px */
		--slide-width: min(85vw, 720px);
		max-width: 1200px;
		margin-inline: auto;
	}

	.track {
		display: flex;
		gap: 1rem;
		overflow-x: auto; /* Container wird horizontal scrollbar */
		overscroll-behavior-x: contain; /* verhindert die "Zurück"-Wischgeste des Browsers */
		scroll-snap-type: x mandatory; /* x = horizontal, mandatory = immer einrasten */

		/* Innenabstand links/rechts: Dadurch können auch das erste und das
           letzte Foto genau in die Mitte scrollen */
		padding-inline: max(0px, calc((100% - var(--slide-width)) / 2));
		padding-block: 0.5rem 1rem;

		scrollbar-width: thin;
		scrollbar-color: #444 transparent;
	}

	.track:focus-visible {
		outline: 3px solid var(--accent);
		outline-offset: 4px;
		border-radius: 8px;
	}

	.slide {
		flex: 0 0 var(--slide-width);
		scroll-snap-align: center; /* Mitte des Fotos rastet in der Mitte des Containers ein */
		scroll-snap-stop: always; /* schnelles Wischen überspringt keine Fotos */
	}

	.slide img {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 3 / 2; /* alle Fotos im gleichen Format */
		object-fit: cover; /* füllt die Fläche, ohne zu verzerren */
		border-radius: 16px;
		user-select: none;
	}

	.caption {
		margin: 0.75rem 0 0;
		text-align: center;
		color: var(--muted);
		letter-spacing: 0.03em;
	}

	.controls {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 1rem;
		margin-top: 0.5rem;
	}

	.arrow {
		width: 44px; /* mind. 44px: gut mit dem Finger zu treffen */
		height: 44px;
		border-radius: 50%;
		border: 1px solid #444;
		background: transparent;
		color: inherit;
		font-size: 1.6rem;
		line-height: 1;
		cursor: pointer;
		transition:
			background-color 0.2s,
			border-color 0.2s;
	}

	.arrow:hover:not(:disabled) {
		background: #222;
		border-color: var(--accent);
	}

	.arrow:disabled {
		opacity: 0.3;
		cursor: default;
	}

	.dots {
		display: flex;
	}

	/* Klickfläche 24x24px (WCAG-Mindestgröße), der sichtbare Punkt ist kleiner */
	.dot {
		width: 24px;
		height: 24px;
		padding: 0;
		border: none;
		background: none;
		cursor: pointer;
		display: grid;
		place-items: center;
	}

	.dot::before {
		content: '';
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: #555;
		transition:
			background-color 0.2s,
			transform 0.2s;
	}

	.dot.active::before {
		background: var(--accent);
		transform: scale(1.4);
	}

	.counter {
		text-align: center;
		color: var(--muted);
		font-size: 0.85rem;
		margin: 0.5rem 0 0;
	}
</style>
