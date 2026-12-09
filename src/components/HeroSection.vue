<script lang="ts">
import { defineComponent } from 'vue'

import PrimaryNavigation from './PrimaryNavigation.vue'

export default defineComponent({
  name: 'HeroSection',
  components: {
    PrimaryNavigation,
  },
})
</script>

<template>
  <section class="hero" aria-labelledby="hero-title">
    <header class="site-header">
      <h1 id="hero-title">
        Sarah Dulat-Boussaid — Design Engineer. I design what I build. From product design to
        front-end engineering, from concept to production.
      </h1>
      <PrimaryNavigation class="hero-navigation" work-href="#work" contact-href="#contact" />
    </header>
  </section>
</template>

<style scoped>
.site-header {
  position: relative;
  z-index: 2;
  max-width: 1160px;
}

.hero-navigation {
  margin-top: 32px;
}

.hero {
  --hero-top-padding: 72px;
  position: relative;
  min-height: clamp(544px, calc(100svh - 224px), 816px);
  padding: var(--hero-top-padding) var(--page-padding) var(--space-10);
  isolation: isolate;
}

h1 {
  --headline-fade: 56px;
  position: relative;
  max-width: 1160px;
  margin: 0;
  font-size: var(--font-hero);
  font-weight: var(--font-weight-hero);
  letter-spacing: var(--letter-spacing-hero);
  line-height: var(--line-height-hero);
}

h1::before {
  position: absolute;
  top: calc(-1 * var(--hero-top-padding));
  bottom: calc(-1 * var(--headline-fade));
  left: calc(-1 * var(--page-padding));
  z-index: -1;
  width: 100vw;
  background: linear-gradient(
    var(--color-background) calc(100% - var(--headline-fade)),
    transparent
  );
  pointer-events: none;
  content: '';
}

@media (max-width: 768px) {
  .hero-navigation {
    margin-top: 24px;
  }

  .hero {
    --hero-top-padding: 40px;
    min-height: clamp(500px, calc(100svh - 200px), 680px);
    padding-bottom: var(--space-8);
  }

  h1 {
    max-width: 34rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    transition-duration: 0.01ms !important;
  }
}
</style>
