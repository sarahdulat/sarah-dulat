<script lang="ts">
import { defineComponent } from 'vue'

import { caseStudies } from '../content/caseStudies'
import { caseStudyRoute } from '../router/caseStudyRoute'
import ProjectCard from './ProjectCard.vue'

export default defineComponent({
  name: 'SelectedWork',
  components: {
    ProjectCard,
  },
  props: { workSamples: Boolean },
  setup() {
    return { caseStudies, caseStudyRoute }
  },
})
</script>

<template>
  <section id="work" class="work-section" aria-labelledby="work-heading">
    <h2 id="work-heading">Selected work</h2>
    <div class="project-grid">
      <ProjectCard
        v-for="caseStudy in caseStudies"
        :key="caseStudy.slug"
        :title="caseStudy.title"
        :description="caseStudy.summary"
        :to="caseStudyRoute(caseStudy.slug, workSamples)"
        link-label="View case study"
        :thumbnail="caseStudy.thumbnail"
      />
    </div>
  </section>
</template>

<style scoped>
.work-section {
  padding: var(--space-5) var(--page-padding) var(--space-11);
  scroll-margin-top: var(--space-4);
}

h2 {
  margin: 0;
  font-size: var(--font-label);
  font-weight: 600;
  letter-spacing: 0.22em;
  text-transform: uppercase;
}

.project-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-6);
  margin-top: var(--space-5);
}

@media (max-width: 768px) {
  .work-section {
    padding-bottom: var(--space-9);
  }

  .project-grid {
    grid-template-columns: 1fr;
    gap: var(--space-8);
    margin-top: var(--space-2);
  }
}
</style>
