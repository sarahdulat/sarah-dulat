<script lang="ts">
import { defineComponent } from 'vue'

import AboutSection from '../components/AboutSection.vue'
import AmbientGlow from '../components/AmbientGlow.vue'
import ContactSection from '../components/ContactSection.vue'
import HeroSection from '../components/HeroSection.vue'
import SelectedWork from '../components/SelectedWork.vue'

export default defineComponent({
  name: 'HomePage',
  components: {
    AboutSection,
    AmbientGlow,
    ContactSection,
    HeroSection,
    SelectedWork,
  },
})
</script>

<template>
  <main id="top" class="home-page">
    <div class="hero-stage">
      <AmbientGlow class="hero-background" variant="iridescent" />
      <HeroSection />
    </div>
    <SelectedWork />
    <AboutSection />
    <ContactSection />
  </main>
</template>

<style scoped>
.home-page {
  isolation: isolate;
}

.hero-stage {
  position: relative;
}
</style>
