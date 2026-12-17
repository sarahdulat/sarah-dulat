import type { RouteLocationRaw } from 'vue-router'

export const caseStudyRouteName = 'case-study'
export const workSampleCaseStudyRouteName = 'work-sample-case-study'

export function caseStudyRoute(slug: string, workSamples = false): RouteLocationRaw {
  return {
    name: workSamples ? workSampleCaseStudyRouteName : caseStudyRouteName,
    params: { slug },
  }
}
