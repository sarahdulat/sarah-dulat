<script setup lang="ts">
import InteriorHero from '../components/InteriorHero.vue'
import SelectedWork from '../components/SelectedWork.vue'
</script>

<template>
  <main id="top">
    <InteriorHero labelledby="work-samples-title" work-samples class="samples-intro">
      <h1 id="work-samples-title">Work samples</h1>
      <p>Case studies by Sarah Dulat-Boussaid, design engineer.</p>
    </InteriorHero>
    <SelectedWork work-samples />
  </main>
</template>

<style scoped>
.samples-intro {
  min-height: auto;
  padding-bottom: var(--space-7);
}

h1 {
  margin: 0 0 var(--space-3);
  color: var(--color-heading);
  font-size: clamp(40px, 6vw, 72px);
  font-weight: 500;
  letter-spacing: -0.045em;
  line-height: 1.05;
}

p {
  margin: 0;
  font-size: var(--font-body-large);
}
</style>
