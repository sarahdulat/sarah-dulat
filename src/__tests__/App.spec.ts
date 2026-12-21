import { beforeAll, describe, expect, it, vi } from 'vitest'

import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import App from '../App.vue'
import AnalyticsConsent from '../components/AnalyticsConsent.vue'
import ContactSection from '../components/ContactSection.vue'
import AboutPage from '../pages/AboutPage.vue'
import CaseStudyPage from '../pages/CaseStudyPage.vue'
import HomePage from '../pages/HomePage.vue'
import NotFoundPage from '../pages/NotFoundPage.vue'
import PrivacyPage from '../pages/PrivacyPage.vue'
import portfolioRouter from '../router'

const router = createRouter({
  history: createMemoryHistory(),
  routes: portfolioRouter.options.routes,
})

describe('work samples', () => {
  it('keeps navigation within the contact-free work samples routes', async () => {
    const samplesRouter = createRouter({
      history: createMemoryHistory(),
      routes: portfolioRouter.options.routes,
    })
    await samplesRouter.push('/work-samples')
    const wrapper = mount(App, { global: { plugins: [samplesRouter] } })

    const expectSamplesNavigation = () => {
      expect(wrapper.find('footer').exists()).toBe(false)
      expect(wrapper.find('a[href^="mailto:"]').exists()).toBe(false)
      expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
      expect(
        wrapper
          .findAll('a[href^="/"]')
          .every((link) => link.attributes('href')?.startsWith('/work-samples')),
      ).toBe(true)
    }

    expect(wrapper.get('h1').text()).toBe('Work samples')
    expect(wrapper.findAll('.project-link')).toHaveLength(2)
    expectSamplesNavigation()

    await samplesRouter.push('/work-samples/about')
    expect(wrapper.get('h1').text()).toBe('Design and engineering, together.')
    expectSamplesNavigation()

    await samplesRouter.push('/work-samples/case-studies/the-skin-routine')
    expect(wrapper.get('h1').text()).toBe('The Skin Routine')
    expect(wrapper.get('.next-project-link').attributes('href')).toBe(
      '/work-samples/case-studies/jest-halny',
    )
    expect(wrapper.find('a[href="https://www.theskinroutine.com"]').exists()).toBe(false)
    expectSamplesNavigation()

    await samplesRouter.push('/work-samples/case-studies/jest-halny')
    expect(wrapper.get('h1').text()).toBe('Is it Halny?')
    expect(wrapper.get('.next-project-link').attributes('href')).toBe(
      '/work-samples/case-studies/the-skin-routine',
    )
    expectSamplesNavigation()

    for (const path of ['/work-samples/case-studies/missing', '/work-samples/missing']) {
      await samplesRouter.push(path)
      expect(wrapper.get('h1').text()).toBe('Page not found.')
      expectSamplesNavigation()
    }

    await samplesRouter.push('/about')
    expect(wrapper.get('footer').text()).toContain('hello@sarahdulat.com')
    wrapper.unmount()
  })
})
const withRouter = { global: { plugins: [router] } }

beforeAll(async () => {
  await router.push('/')
})

describe('portfolio home', () => {
  it('renders the homepage content and both projects', () => {
    const wrapper = mount(HomePage, withRouter)
    const thumbnails = wrapper.findAll('.project-thumbnail')

    expect(wrapper.get('h1').text()).toContain(
      'Sarah Dulat-Boussaid — Design Engineer. I design what I build.',
    )
    expect(wrapper.findAll('.project-card')).toHaveLength(2)
    expect(wrapper.get('#work').attributes('aria-labelledby')).toBe('work-heading')
    expect(wrapper.get('h2#work-heading').text()).toBe('Selected work')
    expect(thumbnails).toHaveLength(2)
    expect(thumbnails[0]!.attributes('alt')).toContain('cost and time commitment')
    expect(thumbnails[1]!.attributes('alt')).toContain('maybe result')
    expect(wrapper.findAll('.project-placeholder')).toHaveLength(0)
    expect(wrapper.text()).toContain('The Skin Routine')
    expect(wrapper.text()).toContain('Is it Halny?')
  })

  it('links the primary navigation to homepage sections', () => {
    const wrapper = mount(HomePage, withRouter)
    const navigationLinks = wrapper.findAll('nav a')

    expect(navigationLinks.map((link) => link.attributes('href'))).toEqual([
      '#work',
      '/about',
      '#contact',
    ])
    expect(wrapper.find('#work').exists()).toBe(true)
    expect(wrapper.find('#about').exists()).toBe(true)
    expect(wrapper.find('#contact').exists()).toBe(true)
  })

  it('gives every homepage content link a real destination', () => {
    const wrapper = mount(HomePage, withRouter)
    const contentLinks = wrapper.findAll('.project-link, .about-section .portfolio-link')

    expect(contentLinks).toHaveLength(3)
    expect(contentLinks.every((link) => Boolean(link.attributes('href')))).toBe(true)
    expect(wrapper.find('a[href="/case-studies/the-skin-routine"]').exists()).toBe(true)
    expect(wrapper.find('a[href="/case-studies/jest-halny"]').exists()).toBe(true)
    expect(wrapper.find('a[href="/about"]').exists()).toBe(true)
  })

  it('uses normalized link variants throughout the page', () => {
    const wrapper = mount(HomePage, withRouter)

    expect(wrapper.findAll('.portfolio-link--nav')).toHaveLength(3)
    expect(wrapper.findAll('.portfolio-link--cta')).toHaveLength(0)
    expect(wrapper.findAll('.portfolio-link--utility')).toHaveLength(8)
  })

  it('places the outlined initials on the page background', () => {
    const wrapper = mount(HomePage, withRouter)

    expect(wrapper.findAll('.ambient-glow--iridescent')).toHaveLength(1)
    expect(wrapper.find('.home-page > .home-background.ambient-glow--iridescent').exists()).toBe(
      true,
    )
    expect(wrapper.find('.hero .ambient-glow').exists()).toBe(false)
    expect(wrapper.find('footer .ambient-glow').exists()).toBe(false)
  })

  it('activates only the initial on the mouse side of the viewport', () => {
    const wrapper = mount(HomePage, withRouter)
    const home = wrapper.get('.home-page').element
    const background = wrapper.get('.home-background').element as HTMLElement
    vi.spyOn(background, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 1200, 900))

    home.dispatchEvent(new PointerEvent('pointermove', { pointerType: 'mouse', clientX: 900 }))
    expect(background.dataset.activeContour).toBe('mirrored-b')

    home.dispatchEvent(new PointerEvent('pointermove', { pointerType: 'mouse', clientX: 300 }))
    expect(background.dataset.activeContour).toBe('d')

    home.dispatchEvent(new PointerEvent('pointerleave'))
    expect(background.dataset.activeContour).toBeUndefined()
    wrapper.unmount()
  })

  it('provides useful secondary footer actions', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    })
    const wrapper = mount(HomePage, withRouter)

    expect(wrapper.find('a[href="https://www.linkedin.com/in/sarahdulat/"]').exists()).toBe(true)
    expect(wrapper.find('a[href="/SarahDulat-Resume.pdf"]').exists()).toBe(true)
    expect(wrapper.text()).toContain('contract and project-based work')
    expect(wrapper.text()).toContain('Basel, Switzerland')
    expect(wrapper.text()).toContain('Working remotely across time zones')
    expect(wrapper.text()).toContain('Analytics settings')
    expect(wrapper.find('a[href="/privacy"]').exists()).toBe(true)

    await wrapper.get('button[aria-label="Copy hello@sarahdulat.com"]').trigger('click')

    expect(writeText).toHaveBeenCalledWith('hello@sarahdulat.com')
    expect(wrapper.get('button[aria-label="Email copied"]').text()).toContain(
      'hello@sarahdulat.com',
    )
    expect(wrapper.get('.copy-tooltip').classes()).toContain('copy-tooltip--visible')
    expect(wrapper.get('.copy-status').text()).toBe('Email copied')
  })

  it('keeps Google Analytics unloaded when analytics consent is declined', async () => {
    window.localStorage.removeItem('analytics-consent')
    document.getElementById('google-analytics-script')?.remove()
    const wrapper = mount(AnalyticsConsent)
    await wrapper.vm.$nextTick()

    expect(wrapper.text()).toContain('Optional analytics')
    expect(document.getElementById('google-analytics-script')).toBeNull()

    await wrapper.get('button').trigger('click')

    expect(window.localStorage.getItem('analytics-consent')).toBe('denied')
    expect(document.getElementById('google-analytics-script')).toBeNull()
    wrapper.unmount()
  })

  it('loads Google Analytics only after analytics consent is allowed', async () => {
    window.localStorage.removeItem('analytics-consent')
    document.getElementById('google-analytics-script')?.remove()
    const wrapper = mount(AnalyticsConsent)
    await wrapper.vm.$nextTick()

    await wrapper.get('.portfolio-preferences__button--primary').trigger('click')

    expect(window.localStorage.getItem('analytics-consent')).toBe('granted')
    expect(document.getElementById('google-analytics-script')?.getAttribute('src')).toBe(
      'https://www.googletagmanager.com/gtm.js?id=G-ZZ6FNTXG7H',
    )
    const commands = window.dataLayer?.map((command) => Array.from(command))
    expect(commands?.slice(-3)).toEqual([
      ['set', 'send_page_view', false],
      ['js', expect.any(Date)],
      ['event', 'page_view', expect.objectContaining({ send_to: 'G-ZZ6FNTXG7H' })],
    ])
    wrapper.unmount()
    document.getElementById('google-analytics-script')?.remove()
  })

  it('does not render the consent panel on the first frame when consent is already saved', () => {
    window.localStorage.setItem('analytics-consent', 'granted')

    const wrapper = mount(AnalyticsConsent)

    expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
    wrapper.unmount()
  })

  it('reopens analytics preferences from the footer', async () => {
    window.localStorage.setItem('analytics-consent', 'denied')
    const wrapper = mount({
      components: { AnalyticsConsent, ContactSection },
      template: '<AnalyticsConsent /><ContactSection />',
    })
    await wrapper.vm.$nextTick()

    expect(wrapper.find('[role="dialog"]').exists()).toBe(false)

    await wrapper.get('.footer-meta button').trigger('click')

    expect(wrapper.get('[role="dialog"]').text()).toContain('Optional analytics')
    wrapper.unmount()
  })

  it('renders the internal about page', () => {
    const wrapper = mount(AboutPage)
    const navigationLinks = wrapper.findAll('nav a')

    expect(wrapper.get('h1').text()).toBe('Design and engineering, together.')
    expect(wrapper.text()).toContain('12+ years of experience')
    expect(wrapper.text()).toContain('I’ve been designing and building websites since I was 12')
    expect(wrapper.text()).toContain('How I work')
    expect(wrapper.text()).toContain('Beyond the screen')
    expect(wrapper.text()).toContain('Product Design & UX')
    expect(wrapper.find('a[href="https://lawsofux.com/"]').exists()).toBe(true)
    expect(wrapper.findAll('.about-figure img')).toHaveLength(2)
    expect(wrapper.findAll('.about-figure img').every((image) => image.attributes('srcset'))).toBe(
      true,
    )
    expect(wrapper.find('a[href="/"]').exists()).toBe(true)
    expect(navigationLinks.map((link) => link.attributes('href'))).toEqual([
      '/#work',
      '/about',
      '#contact',
    ])
  })

  it('renders a privacy policy tailored to the portfolio services', () => {
    const wrapper = mount(PrivacyPage)

    expect(wrapper.get('h1').text()).toBe('Privacy Policy')
    expect(wrapper.text()).toContain('GitHub Pages')
    expect(wrapper.text()).toContain('Google Analytics 4')
    expect(wrapper.text()).toContain('does not load until you select “Allow analytics.”')
    expect(wrapper.text()).toContain('Your rights')
    expect(wrapper.find('a[href="mailto:hello@sarahdulat.com"]').exists()).toBe(true)
    expect(wrapper.find('a[href="/privacy"]').exists()).toBe(true)
  })

  it('renders the Skin Routine case study with responsive images and placeholders', () => {
    const wrapper = mount(CaseStudyPage, {
      ...withRouter,
      props: { slug: 'the-skin-routine' },
    })

    expect(wrapper.get('h1').text()).toBe('The Skin Routine')
    expect(wrapper.find('.case-study-article').exists()).toBe(true)
    expect(wrapper.text()).toContain('From spreadsheet to interactive chart')
    expect(wrapper.text()).toContain('Handling complexity')
    expect(wrapper.text()).toContain('An ongoing experiment')
    expect(wrapper.findAll('figure')).toHaveLength(6)
    expect(wrapper.findAll('.project-image')).toHaveLength(6)
    expect(wrapper.findAll('.image-placeholder')).toHaveLength(0)
    expect(wrapper.get('.project-image').attributes('srcset')).toContain('640w')
    expect(wrapper.get('.project-image').attributes('srcset')).toContain('2560w')
    expect(wrapper.get('.project-image').attributes('loading')).toBe('eager')
    expect(wrapper.get('.project-image').attributes('fetchpriority')).toBe('high')
    expect(
      wrapper
        .findAll('.project-image')
        .slice(1)
        .every((image) => image.attributes('loading') === 'lazy'),
    ).toBe(true)
    expect(wrapper.find('.editorial-figure--align-right').exists()).toBe(true)
    expect(wrapper.find('.editorial-figure--width-medium').exists()).toBe(true)
    expect(wrapper.find('a[href="https://www.theskinroutine.com"]').exists()).toBe(true)
    expect(wrapper.find('a[href="/case-studies/jest-halny"]').text()).toContain('Is it Halny?')
  })

  it('cycles from the second case study back to the first project', () => {
    const wrapper = mount(CaseStudyPage, {
      ...withRouter,
      props: { slug: 'jest-halny' },
    })

    expect(wrapper.text()).toContain('What makes it Halny?')
    expect(wrapper.text()).toContain('Turning weather into an indicator')
    expect(wrapper.text()).toContain('Simplifying the interface')
    expect(wrapper.text()).toContain('Building the experience')
    expect(wrapper.text()).toContain('What I would improve')
    expect(wrapper.find('iframe').exists()).toBe(false)
    expect(wrapper.get('.article-side-figure img').attributes('alt')).toContain(
      'six individual weather condition cards',
    )
    expect(
      wrapper
        .find(
          'a[href="https://aerapa.conference.ubbcluj.ro/2015/PDF/15_SLIWINSKA_CIARANEK_109_116.pdf"]',
        )
        .exists(),
    ).toBe(true)
    expect(wrapper.find('a[href="/case-studies/the-skin-routine"]').text()).toContain(
      'The Skin Routine',
    )
  })

  it('renders a useful not-found page for unknown routes and case studies', () => {
    const pageWrapper = mount(NotFoundPage, withRouter)
    const caseStudyWrapper = mount(CaseStudyPage, {
      ...withRouter,
      props: { slug: 'missing-project' },
    })

    expect(pageWrapper.get('h1').text()).toBe('Page not found.')
    expect(pageWrapper.find('a[href="/"]').exists()).toBe(true)
    expect(pageWrapper.find('a[href="/case-studies/the-skin-routine"]').exists()).toBe(true)
    expect(pageWrapper.find('a[href="/case-studies/jest-halny"]').exists()).toBe(true)
    expect(caseStudyWrapper.get('h1').text()).toBe('Page not found.')
  })
})
