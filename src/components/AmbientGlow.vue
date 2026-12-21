<script lang="ts">
import type { PropType } from 'vue'
import { defineComponent, useId } from 'vue'

import { outlineRipple, rippleDurationMs } from '../lib/outlineRipple'

type GlowVariant = 'filled' | 'iridescent'

const heroContours = [
  {
    name: 'mirrored-b',
    outline:
      'M204 17 H111 C60 17 27 34 27 66 C27 88 45 102 76 109 C42 115 17 131 17 159 C17 191 53 207 109 207 H204 Q218 207 218 193 V31 Q218 17 204 17 Z',
  },
  {
    name: 'd',
    outline:
      'M33 19 H98 C174 19 224 55 224 111 C224 169 175 205 98 205 H33 Q19 205 19 191 V33 Q19 19 33 19 Z',
  },
]
const colorBands = [
  { name: 'gold', blur: '9 3' },
  { name: 'coral', blur: '3 1' },
  { name: 'lavender', blur: '2 0.7' },
]
const rippleEnds = new WeakMap<SVGPathElement, number>()

export default defineComponent({
  name: 'AmbientGlow',
  setup() {
    return { colorBands, heroContours, rippleDurationMs, filterId: useId() }
  },
  props: {
    variant: {
      type: String as PropType<GlowVariant>,
      default: 'filled',
    },
  },
  mounted() {
    if (this.variant !== 'iridescent') return

    const host = (this.$el as HTMLElement).parentElement
    host?.addEventListener('pointermove', this.moveContours)
    host?.addEventListener('pointerup', this.tapContour)
    host?.addEventListener('pointerleave', this.resetContours)
  },
  beforeUnmount() {
    const host = (this.$el as HTMLElement).parentElement
    host?.removeEventListener('pointermove', this.moveContours)
    host?.removeEventListener('pointerup', this.tapContour)
    host?.removeEventListener('pointerleave', this.resetContours)
  },
  methods: {
    moveContours(event: PointerEvent) {
      if (event.pointerType !== 'mouse') return

      const background = this.$el as HTMLElement
      const { left, top, width, height } = background.getBoundingClientRect()
      const x = (event.clientX - left) / width
      const y = (event.clientY - top) / height - 0.5
      const { style } = background
      const activeContour = x < 0.5 ? 'd' : 'mirrored-b'
      const previousY = Number(style.getPropertyValue('--pointer-y'))

      if (
        background.dataset.activeContour !== activeContour ||
        Math.floor(previousY * 4) !== Math.floor(y * 4)
      ) {
        this.rippleContour(background, activeContour, event)
      }

      background.dataset.activeContour = activeContour
      style.setProperty('--pointer-x', String(x))
      style.setProperty('--pointer-y', String(y))
    },
    tapContour(event: PointerEvent) {
      if (event.pointerType !== 'touch' || !event.isPrimary) return

      const background = this.$el as HTMLElement
      const { left, width } = background.getBoundingClientRect()
      const activeContour = event.clientX < left + width / 2 ? 'd' : 'mirrored-b'
      this.rippleContour(background, activeContour, event)
    },
    rippleContour(background: HTMLElement, activeContour: string, event: PointerEvent) {
      if (!window.matchMedia?.('(prefers-reduced-motion: no-preference)').matches) return

      const contour = background.querySelector(`.contour-${activeContour}`)
      const path = contour?.querySelector('path')
      const now = performance.now()
      if (!contour || !path || now < (rippleEnds.get(path) ?? 0)) return

      const frames = outlineRipple(
        path,
        { x: event.clientX, y: event.clientY },
        activeContour === 'd' ? 1 : -1,
      )
      if (!frames) return

      rippleEnds.set(path, now + rippleDurationMs)
      for (const ripple of contour.querySelectorAll<SVGAnimateElement>('animate')) {
        ripple.setAttribute('values', frames)
        ripple.beginElement()
      }
    },
    resetContours() {
      const background = this.$el as HTMLElement
      delete background.dataset.activeContour
    },
  },
})
</script>

<template>
  <div
    class="ambient-glow"
    :class="variant === 'iridescent' ? 'ambient-glow--iridescent' : 'ambient-glow--hero'"
    aria-hidden="true"
  >
    <template v-if="variant === 'iridescent'">
      <svg
        v-for="contour in heroContours"
        :key="contour.name"
        class="contour"
        :class="`contour-${contour.name}`"
        viewBox="0 0 240 222"
        preserveAspectRatio="none"
      >
        <defs>
          <filter
            v-for="band in colorBands"
            :id="`${filterId}-${contour.name}-${band.name}`"
            :key="band.name"
            x="-40%"
            y="-40%"
            width="180%"
            height="180%"
            color-interpolation-filters="sRGB"
          >
            <feGaussianBlur :stdDeviation="band.blur" />
          </filter>
        </defs>
        <path
          v-for="band in colorBands"
          :key="band.name"
          :class="`contour-band--${band.name}`"
          :d="contour.outline"
          :filter="`url(#${filterId}-${contour.name}-${band.name})`"
        >
          <animate
            attributeName="d"
            begin="indefinite"
            :dur="`${rippleDurationMs}ms`"
            restart="whenNotActive"
          />
        </path>
      </svg>
    </template>
    <template v-else>
      <span class="glow glow-coral"></span>
      <span class="glow glow-lavender"></span>
      <span class="glow glow-gold"></span>
    </template>
  </div>
</template>

<style scoped>
.ambient-glow {
  position: absolute;
  z-index: -1;
  pointer-events: none;
}

.ambient-glow--hero {
  top: 20%;
  right: -10vw;
  bottom: -5%;
  left: 26%;
}

.ambient-glow--iridescent {
  position: fixed;
  inset: 0;
  overflow: clip;
  opacity: 0.5;
}

.contour {
  --band-width: clamp(17px, 2.3vw, 30px);
  --contour-peek: clamp(105px, 14vw, 240px);
  position: absolute;
  top: -8%;
  width: var(--contour-width);
  height: 116%;
  overflow: visible;
  fill: none;
  transform: rotate(var(--contour-angle));
}

.contour path {
  vector-effect: non-scaling-stroke;
}

.contour-band--gold {
  stroke: #ffda83;
  stroke-width: calc(var(--band-width) * 4.25);
}

.contour-band--coral {
  stroke: #f3aa9f;
  stroke-width: calc(var(--band-width) * 2.75);
}

.contour-band--lavender {
  fill: var(--color-background);
  stroke: #cbb9ee;
  stroke-width: calc(var(--band-width) * 1.15);
  paint-order: stroke fill;
}

@media (hover: hover) and (pointer: fine) {
  .contour-band--gold {
    filter: blur(12px);
  }

  .contour-band--coral {
    filter: blur(4px);
  }

  .contour-band--lavender {
    filter: blur(3px);
  }
}

.contour-mirrored-b {
  --contour-angle: -8deg;
  --contour-width: min(82%, 1240px);
  right: calc(var(--contour-peek) - var(--contour-width));
  transform-origin: left center;
}

.contour-d {
  --contour-angle: 11deg;
  --contour-width: min(68%, 1040px);
  left: calc(var(--contour-peek) - var(--contour-width));
  opacity: 0.7;
  transform-origin: right center;
}

@media (prefers-reduced-motion: no-preference) {
  .contour {
    transition:
      translate 500ms ease-out,
      scale 420ms ease-out;
  }

  .contour-mirrored-b {
    animation: contour-drift 30s ease-in-out infinite alternate;
  }

  .contour-d {
    animation: contour-drift 36s ease-in-out infinite alternate-reverse;
  }

  [data-active-contour='mirrored-b'] .contour-mirrored-b {
    translate: calc((var(--pointer-x, 0.5) - 0.5) * 44px) calc(var(--pointer-y, 0) * 24px);
    scale: calc(1 + (var(--pointer-x, 0.5) - 0.5) * 0.12) calc(1 + var(--pointer-y, 0) * 0.14);
  }

  [data-active-contour='d'] .contour-d {
    translate: calc((0.5 - var(--pointer-x, 0.5)) * 28px) calc(var(--pointer-y, 0) * -34px);
    scale: calc(1 + var(--pointer-y, 0) * 0.14) calc(1 + (0.5 - var(--pointer-x, 0.5)) * 0.12);
  }
}

@keyframes contour-drift {
  to {
    transform: translate3d(3%, -3%, 0) rotate(calc(var(--contour-angle) + 5deg)) scale(1.03);
  }
}

.glow {
  position: absolute;
  display: block;
  border-radius: 50%;
  filter: blur(56px);
  opacity: 0.72;
  transform: translate3d(0, 0, 0);
  will-change: transform;
}

.glow-coral {
  top: 5%;
  left: 5%;
  width: min(52vw, 752px);
  height: min(42vw, 608px);
  background: radial-gradient(ellipse at center, var(--color-glow-coral), transparent 69%);
  animation: coral-drift 28s ease-in-out infinite alternate;
}

.glow-lavender {
  top: -5%;
  right: 0;
  width: min(44vw, 640px);
  height: min(40vw, 576px);
  background: radial-gradient(ellipse at center, var(--color-glow-lavender), transparent 69%);
  animation: lavender-drift 34s ease-in-out infinite alternate;
}

.glow-gold {
  right: 15%;
  bottom: -10%;
  width: min(42vw, 608px);
  height: min(34vw, 496px);
  background: radial-gradient(ellipse at center, var(--color-glow-gold), transparent 70%);
  animation: gold-drift 31s ease-in-out infinite alternate;
}

@keyframes coral-drift {
  to {
    transform: translate3d(5%, -4%, 0) scale(1.04);
  }
}

@keyframes lavender-drift {
  to {
    transform: translate3d(-6%, 5%, 0) scale(0.97);
  }
}

@keyframes gold-drift {
  to {
    transform: translate3d(-4%, -6%, 0) scale(1.05);
  }
}

@media (max-width: 768px) {
  .contour {
    --contour-peek: clamp(65px, 14vw, 105px);
  }

  .contour-mirrored-b {
    --contour-width: min(97%, 620px);
  }

  .contour-d {
    --contour-width: min(88%, 550px);
  }

  .ambient-glow--hero {
    top: 24%;
    right: -74%;
    bottom: -3%;
    left: -2%;
  }

  .ambient-glow--hero .glow {
    filter: blur(40px);
  }

  .ambient-glow--hero .glow-coral {
    top: 18%;
    left: 0;
    width: 118vw;
    height: 92vw;
  }

  .ambient-glow--hero .glow-lavender {
    top: -4%;
    right: -8%;
    width: 96vw;
    height: 88vw;
  }

  .ambient-glow--hero .glow-gold {
    right: 12%;
    bottom: -3%;
    width: 104vw;
    height: 78vw;
  }
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
  }

  .glow {
    transform: none !important;
    will-change: auto;
  }
}
</style>
