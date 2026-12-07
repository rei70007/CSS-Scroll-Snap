import Carousel from '#lib/components/Carousel.svelte';
    import { photos } from '#lib/data/photos.js';
</script>

<svelte:head>
    <title>GTA Fanseite · CSS Scroll Snap</title>
    <meta
        name="description"
        content="Inoffizielle GTA-VI-Fanseite mit einem Karussell aus reinem CSS Scroll Snap."
    />
</svelte:head>

<section class="hero">
    <h1>Grand Theft Auto</h1>
    <p class="lead">Entdecke die Schauplätze – wische, scrolle oder nutze die Pfeile.</p>
</section>

<Carousel {photos} label="Schauplätze" />

<style>
    .hero {
        text-align: center;
        margin: 1rem auto 2rem;
        max-width: 44rem;
    }

    h1 {
        font-size: clamp(2.2rem, 7vw, 4.5rem);
        font-weight: 800;
        line-height: 1.05;
        text-transform: uppercase;
        margin: 0 0 0.75rem;
    }

    .lead {
        color: var(--muted);
        margin: 0;
    }
</style>