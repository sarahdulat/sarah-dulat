import { expect, test } from '@playwright/test'

test('shows the complete portfolio homepage', async ({ page }) => {
  await page.goto('/')

  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'Sarah Dulat-Boussaid — Design Engineer. I design what I build.',
  )
  await expect(page.getByRole('heading', { name: 'Selected work' })).toBeVisible()
  await expect(page.locator('.project-card')).toHaveCount(2)
  await expect(page.getByRole('heading', { name: 'Have something in mind?' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Copy hello@sarahdulat.com' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'View case study' })).toHaveCount(2)
  await expect(page.getByRole('link', { name: 'View case study' }).first()).toHaveAttribute(
    'href',
    '/case-studies/the-skin-routine',
  )
})

test('lets the selected work images peek into a typical desktop viewport', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')

  const workHeading = page.getByRole('heading', { name: 'Selected work' })
  const headingBox = await workHeading.boundingBox()
  const firstProjectImage = await page.locator('.project-media').first().boundingBox()

  expect(headingBox).not.toBeNull()
  expect(headingBox!.y).toBeLessThan(900)
  expect(headingBox!.y).toBeGreaterThan(640)
  expect(firstProjectImage).not.toBeNull()
  expect(firstProjectImage!.y).toBeLessThan(900)
  expect(firstProjectImage!.y).toBeGreaterThan(760)
})

test('reopens analytics preferences from the footer', async ({ page }) => {
  await page.goto('/')

  const dialog = page.getByRole('dialog', { name: 'Optional analytics' })
  await expect(dialog).toBeVisible()
  await dialog.getByRole('button', { name: 'Decline' }).click()
  await expect(dialog).toBeHidden()

  await page.getByRole('button', { name: 'Analytics settings' }).click()
  await expect(dialog).toBeVisible()
})

test('keeps the DB artwork fixed behind the homepage as it scrolls', async ({ page }) => {
  await page.goto('/')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const background = page.locator('.home-background')
  const work = page.locator('#work')

  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 390, height: 720 },
  ]) {
    await page.setViewportSize(viewport)
    await expect(background).toHaveCSS('position', 'fixed')
    await work.scrollIntoViewIfNeeded()
    expect(await background.boundingBox()).toEqual({ x: 0, y: 0, ...viewport })

    for (const contour of await background.locator('.contour').all()) {
      const box = await contour.boundingBox()
      expect(box?.y).toBeLessThan(0)
      expect(box!.y + box!.height).toBeGreaterThan(viewport.height)
    }
  }
})

test('ripples only the outline on the hovered side', async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 900 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const outlineLengths = () =>
    page
      .locator('.home-background .contour-band--lavender')
      .evaluateAll((paths) => paths.map((path) => (path as SVGPathElement).getTotalLength()))

  const [restingB, restingD] = await outlineLengths()
  await page.mouse.move(900, 370)
  await expect
    .poll(
      async () => {
        const [b, d] = await outlineLengths()
        return b !== restingB && d === restingD
      },
      { intervals: [50, 100] },
    )
    .toBe(true)

  const animation = page.locator('.contour-mirrored-b .contour-band--lavender animate')
  await expect(animation).toHaveAttribute('values', /^M/)
  const firstFrames = await animation.getAttribute('values')
  await expect(animation).toHaveAttribute('dur', '1650ms')
  await expect.poll(outlineLengths).toEqual([restingB, restingD])

  await page.mouse.move(900, 700)
  await expect(animation).not.toHaveAttribute('values', firstFrames!)
})

test.describe('DB artwork on touch screens', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })

  test('uses SVG blur and ripples only the tapped side', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto('/')
    const left = page.locator('.contour-d .contour-band--lavender')
    const right = page.locator('.contour-mirrored-b .contour-band--lavender')
    const leftAnimation = left.locator('animate')
    const rightAnimation = right.locator('animate')

    await expect(left).toHaveCSS('filter', /url\(.*-d-lavender/)
    await page.touchscreen.tap(40, 400)
    await expect(leftAnimation).toHaveAttribute('values', /^M/)
    await expect(rightAnimation).not.toHaveAttribute('values', /^M/)

    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.touchscreen.tap(350, 400)
    await expect(rightAnimation).not.toHaveAttribute('values', /^M/)
  })
})
