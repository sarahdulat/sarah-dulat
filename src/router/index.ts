import { createRouter, createWebHistory, type RouteLocationNormalized } from 'vue-router'

import { caseStudies, getCaseStudy } from '../content/caseStudies'
import { trackPageView } from '../lib/analytics'
import AboutPage from '../pages/AboutPage.vue'
import CaseStudyPage from '../pages/CaseStudyPage.vue'
import HomePage from '../pages/HomePage.vue'
import NotFoundPage from '../pages/NotFoundPage.vue'
import PrivacyPage from '../pages/PrivacyPage.vue'
import WorkSamplesPage from '../pages/WorkSamplesPage.vue'
import { caseStudyRouteName, workSampleCaseStudyRouteName } from './caseStudyRoute'

const siteName = 'Sarah Dulat-Boussaid'
const defaultTitle = `${siteName} — Design Engineer`
const defaultDescription =
  'Sarah Dulat-Boussaid is a design engineer bringing thoughtful product design and front-end engineering together.'

function setMetaTag(attribute: 'name' | 'property', key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`)

  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, key)
    document.head.appendChild(element)
  }

  element.content = content
}

function setCanonicalUrl(url: string) {
  let element = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')

  if (!element) {
    element = document.createElement('link')
    element.rel = 'canonical'
    document.head.appendChild(element)
  }

  element.href = url
}

function getSlug(route: RouteLocationNormalized) {
  const slug = route.params.slug
  return Array.isArray(slug) ? slug[0] : slug
}

function updatePageMetadata(route: RouteLocationNormalized) {
  const slug = getSlug(route)
  const caseStudy = slug ? getCaseStudy(slug) : undefined
  const isCaseStudy =
    route.name === caseStudyRouteName || route.name === workSampleCaseStudyRouteName
  const isNotFound =
    route.name === 'not-found' ||
    route.name === 'work-samples-not-found' ||
    (isCaseStudy && !caseStudy)
  const defaultImage = caseStudies[0]?.thumbnail

  let title = defaultTitle
  let description = defaultDescription
  let image = defaultImage?.image.src
  let imageAlt = defaultImage?.alt
  let type = 'website'

  if (route.name === 'work-samples') {
    title = `Work Samples — ${siteName}`
    description = 'Selected design and front-end engineering case studies by Sarah Dulat-Boussaid.'
  } else if (route.name === 'about' || route.name === 'work-samples-about') {
    title = `About — ${siteName}`
    description =
      'Learn about Sarah Dulat-Boussaid’s experience across product design, front-end engineering, design systems, accessibility, and interaction design.'
  } else if (route.name === 'privacy') {
    title = `Privacy Policy — ${siteName}`
    description =
      'Learn how this portfolio handles website hosting data, optional analytics, consent preferences, and privacy rights.'
  } else if (isCaseStudy && caseStudy) {
    title = `${caseStudy.title} Case Study — ${siteName}`
    description = caseStudy.summary
    image = caseStudy.thumbnail?.image.src ?? image
    imageAlt = caseStudy.thumbnail?.alt ?? imageAlt
    type = 'article'
  } else if (isNotFound) {
    title = `Page Not Found — ${siteName}`
    description = 'The requested page could not be found.'
  }

  const canonicalUrl = new URL(route.path, window.location.origin).toString()
  const imageUrl = image ? new URL(image, window.location.origin).toString() : undefined

  document.title = title
  setMetaTag('name', 'description', description)
  setMetaTag('name', 'robots', isNotFound ? 'noindex, follow' : 'index, follow')
  setMetaTag('property', 'og:title', title)
  setMetaTag('property', 'og:description', description)
  setMetaTag('property', 'og:type', type)
  setMetaTag('property', 'og:url', canonicalUrl)
  setMetaTag('name', 'twitter:card', 'summary_large_image')
  setMetaTag('name', 'twitter:title', title)
  setMetaTag('name', 'twitter:description', description)

  if (imageUrl) {
    setMetaTag('property', 'og:image', imageUrl)
    setMetaTag('name', 'twitter:image', imageUrl)
  }

  if (imageAlt) {
    setMetaTag('property', 'og:image:alt', imageAlt)
    setMetaTag('name', 'twitter:image:alt', imageAlt)
  }

  setCanonicalUrl(canonicalUrl)
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomePage,
    },
    {
      path: '/about',
      name: 'about',
      component: AboutPage,
    },
    {
      path: '/privacy',
      name: 'privacy',
      component: PrivacyPage,
    },
    {
      path: '/case-studies/:slug',
      name: caseStudyRouteName,
      component: CaseStudyPage,
      props: true,
    },
    {
      path: '/work-samples',
      meta: { workSamples: true },
      children: [
        { path: '', name: 'work-samples', component: WorkSamplesPage },
        {
          path: 'about',
          name: 'work-samples-about',
          component: AboutPage,
          props: { workSamples: true },
        },
        {
          path: 'case-studies/:slug',
          name: workSampleCaseStudyRouteName,
          component: CaseStudyPage,
          props: (route) => ({ slug: route.params.slug, workSamples: true }),
        },
        {
          path: ':pathMatch(.*)*',
          name: 'work-samples-not-found',
          component: NotFoundPage,
          props: { workSamples: true },
        },
      ],
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: NotFoundPage,
    },
  ],
  scrollBehavior(to) {
    if (to.hash) {
      return { el: to.hash, behavior: 'smooth' }
    }

    return { top: 0 }
  },
})

router.afterEach((route) => {
  updatePageMetadata(route)
  if (!route.meta.workSamples) trackPageView(route.fullPath)
})

export default router
