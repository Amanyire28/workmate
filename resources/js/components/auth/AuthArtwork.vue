<template>
  <!-- Decoration only: blue light, glossy spheres and liquid shapes, drawn with CSS and inline SVG (no images, no libraries).
       Motion is a slow drift of position only, so cheap phones stay smooth, and it stops for people who ask for less motion. -->
  <div class="art" aria-hidden="true">
    <svg class="blob blob-a" viewBox="0 0 400 400" focusable="false">
      <defs>
        <linearGradient :id="`${uid}-a`" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#7DD3FC" stop-opacity="0.95" />
          <stop offset="0.55" stop-color="#3B82F6" stop-opacity="0.75" />
          <stop offset="1" stop-color="#1235B5" stop-opacity="0.25" />
        </linearGradient>
      </defs>
      <path :fill="`url(#${uid}-a)`" d="M291 51c47 28 92 71 98 122s-27 109-74 138-108 30-153 56-74 77-111 71-82-69-66-118 93-68 118-111-2-110 29-146 112-40 159-12Z" />
    </svg>
    <svg class="blob blob-b" viewBox="0 0 400 400" focusable="false">
      <defs>
        <linearGradient :id="`${uid}-b`" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#38BDF8" stop-opacity="0.9" />
          <stop offset="0.6" stop-color="#2563EB" stop-opacity="0.8" />
          <stop offset="1" stop-color="#0B1F6E" stop-opacity="0.9" />
        </linearGradient>
      </defs>
      <path :fill="`url(#${uid}-b)`" d="M54 118c38-47 110-24 162-52S298-23 345 9s64 124 40 182-93 80-142 122-79 104-128 92S18 334 6 275s10-110 48-157Z" />
    </svg>
    <!-- A ribbon of light across the liquid -->
    <svg class="ribbon" viewBox="0 0 600 200" preserveAspectRatio="none" focusable="false">
      <path d="M-20 150C90 60 180 190 300 118S500 10 620 70" fill="none" stroke="#E0F2FE" stroke-opacity="0.35" stroke-width="1.6" />
      <path d="M-20 172C100 88 190 206 310 138S505 38 620 96" fill="none" stroke="#E0F2FE" stroke-opacity="0.18" stroke-width="1.2" />
    </svg>

    <span class="orb orb-1"></span>
    <span class="orb orb-2"></span>
    <span class="orb orb-3"></span>
    <span class="orb orb-4"></span>
    <span class="glass"></span>
    <!-- Keeps the white words readable over the lighter shapes -->
    <span class="scrim"></span>
  </div>
</template>

<script setup>
import { useId } from 'vue';

const uid = useId();
</script>

<style scoped>
.art {
  position: absolute;
  inset: 0;
  overflow: hidden;
  isolation: isolate;
  background:
    radial-gradient(90% 70% at 88% 8%, rgba(56, 189, 248, 0.85), transparent 62%),
    radial-gradient(80% 80% at 8% 100%, rgba(11, 31, 110, 0.9), transparent 65%),
    linear-gradient(152deg, #1235B5 0%, #2563EB 52%, #3B82F6 100%);
}
.blob, .ribbon, .orb, .glass, .scrim { position: absolute; display: block; pointer-events: none; }
/* The liquid shapes may swell past their drawing box without being cut off in a straight line */
.blob, .ribbon { overflow: visible; }

.blob-a { width: 340px; height: 340px; right: -130px; top: -150px; opacity: 0.9; animation: drift-b 17s ease-in-out infinite; }
.blob-b { width: 380px; height: 380px; left: -210px; bottom: -250px; opacity: 0.85; animation: drift-a 21s ease-in-out infinite; }
.ribbon { left: 0; right: 0; bottom: 4%; width: 100%; height: 62%; }

/* A glossy ball: a bright reflection high on the left, deep blue at the far edge, and a thin rim of reflected sky below */
.orb {
  border-radius: 50%;
  background:
    radial-gradient(38% 28% at 32% 22%, rgba(255, 255, 255, 0.95), rgba(255, 255, 255, 0) 70%),
    radial-gradient(60% 40% at 62% 92%, rgba(125, 211, 252, 0.85), transparent 65%),
    radial-gradient(circle at 34% 30%, #BAE6FD 0%, #3B82F6 34%, #1D4ED8 62%, #0B1F6E 100%);
  box-shadow: 0 22px 40px -12px rgba(8, 22, 84, 0.55), inset -6px -10px 22px rgba(8, 22, 84, 0.45);
}
.orb-1 { width: 118px; height: 118px; right: 7%; top: 20%; animation: drift-a 11s ease-in-out infinite; }
.orb-2 { width: 54px; height: 54px; right: 36%; top: 10%; animation: drift-b 9s ease-in-out infinite; }
.orb-3 {
  width: 168px; height: 168px; left: -74px; top: -52px; animation: drift-b 14s ease-in-out infinite;
  background:
    radial-gradient(34% 26% at 58% 34%, rgba(255, 255, 255, 0.85), rgba(255, 255, 255, 0) 70%),
    radial-gradient(circle at 60% 36%, #E0F2FE 0%, #38BDF8 30%, #2563EB 68%, #1235B5 100%);
}
.orb-4 { width: 26px; height: 26px; right: 4%; bottom: 20%; animation: drift-a 8s ease-in-out infinite; }

/* One clear pearl of glass, without a backdrop blur (which is slow on budget phones) */
.glass {
  width: 76px; height: 76px; right: 27%; bottom: 17%; border-radius: 50%;
  background:
    radial-gradient(30% 22% at 32% 24%, rgba(255, 255, 255, 0.9), rgba(255, 255, 255, 0) 70%),
    radial-gradient(circle at 50% 55%, rgba(255, 255, 255, 0.04) 40%, rgba(224, 242, 254, 0.42) 100%);
  border: 1px solid rgba(255, 255, 255, 0.45);
  box-shadow: 0 18px 30px -14px rgba(8, 22, 84, 0.6), inset 0 -8px 18px rgba(186, 230, 253, 0.35);
  animation: drift-b 12s ease-in-out infinite;
}
.scrim { inset: 0; background: linear-gradient(24deg, rgba(8, 22, 84, 0.62) 0%, rgba(8, 22, 84, 0.28) 42%, rgba(8, 22, 84, 0) 70%); }

@keyframes drift-a { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(-6px, 12px, 0); } }
@keyframes drift-b { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(8px, -10px, 0); } }

/* Large screens: the same composition with more room to breathe */
@media (min-width: 1024px) {
  .blob-a { width: 640px; height: 640px; right: -220px; top: -240px; }
  .blob-b { width: 720px; height: 720px; left: -330px; bottom: -380px; }
  .orb-1 { width: 220px; height: 220px; right: 10%; top: 14%; }
  .orb-2 { width: 96px; height: 96px; right: 44%; top: 8%; }
  .orb-3 { width: 300px; height: 300px; left: -130px; top: -90px; }
  .orb-4 { width: 48px; height: 48px; right: 12%; bottom: 36%; }
  .glass { width: 148px; height: 148px; right: 22%; bottom: 12%; }
}

/* Narrow phones: keep the small sphere clear of the logo */
@media (max-width: 420px) { .orb-2 { top: 2%; right: 30%; } }

@media (prefers-reduced-motion: reduce) {
  .blob, .orb, .glass { animation: none; }
}
</style>
