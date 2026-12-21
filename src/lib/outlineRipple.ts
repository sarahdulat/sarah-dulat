const sampleCount = 120
const frameCount = 20

export const rippleDurationMs = 1650

export function outlineRipple(
  path: SVGPathElement,
  cursor: { x: number; y: number },
  outward: 1 | -1,
): string | undefined {
  const matrix = path.getScreenCTM()
  if (!matrix) return

  const length = path.getTotalLength()
  const points = Array.from({ length: sampleCount }, (_, index) =>
    path.getPointAtLength((index / sampleCount) * length),
  )

  let origin = 0
  let closestDistance = Infinity
  const normals = points.map((point, index) => {
    const screenPoint = point.matrixTransform(matrix)
    const distance = (screenPoint.x - cursor.x) ** 2 + (screenPoint.y - cursor.y) ** 2
    if (distance < closestDistance) {
      closestDistance = distance
      origin = index
    }

    const before = points[(index - 1 + sampleCount) % sampleCount]!
    const after = points[(index + 1) % sampleCount]!
    const x = (after.y - before.y) * outward
    const y = (before.x - after.x) * outward
    // Normalize in screen space so the ripple has the same depth on wide and narrow screens.
    const screenLength = Math.hypot(matrix.a * x + matrix.c * y, matrix.b * x + matrix.d * y)
    return screenLength ? { x: x / screenLength, y: y / screenLength } : { x: 0, y: 0 }
  })

  return Array.from({ length: frameCount + 1 }, (_, frame) => {
    const progress = frame / frameCount
    const amplitude = 34 * Math.sin(Math.PI * progress) ** 0.8 * (1 - 0.4 * progress)
    const waveFront = progress * 0.29
    const coordinates = points.map((point, index) => {
      const steps = Math.abs(index - origin)
      const distance = Math.min(steps, sampleCount - steps) / sampleCount
      const offset = distance - waveFront
      const crest = Math.exp(-1 * (offset / 0.04) ** 2)
      const rebound = 0.55 * Math.exp(-1 * ((offset + 0.06) / 0.055) ** 2)
      const displacement = amplitude * (crest - rebound)
      const normal = normals[index]!
      return `${(point.x + normal.x * displacement).toFixed(2)} ${(point.y + normal.y * displacement).toFixed(2)}`
    })
    return `M${coordinates.join(' L')} Z`
  }).join(';')
}
