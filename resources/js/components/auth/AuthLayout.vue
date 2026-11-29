<template>
  <!-- The look of the sign-in screens: blue artwork with the heading, and a white panel rising out of it with the form.
       Phones stack the two; large screens set them side by side. The app's header and bottom menu stay as they are.
       Presentation only: the page that uses it owns the form and everything it does. -->
  <div class="auth" :class="{ compact }">
    <div class="auth-hero">
      <AuthArtwork />
      <div class="auth-heading">
        <AppLogo light class="auth-brand" />
        <h1 class="auth-title">{{ title }}</h1>
        <p v-if="subtitle" class="auth-subtitle">{{ subtitle }}</p>
      </div>
    </div>

    <div class="auth-side">
      <div class="auth-panel">
        <div class="auth-form">
          <!-- Problems that aren't about one field -->
          <p v-if="error" class="wm-notice wm-notice-error mb-5" role="alert">
            <i class="bi bi-exclamation-triangle" aria-hidden="true"></i>
            <span>{{ error }}</span>
          </p>

          <slot />

          <div v-if="$slots.footer" class="mt-6 text-center text-[15px] text-[#64748B]">
            <slot name="footer" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import AppLogo from '@/components/AppLogo.vue';
import AuthArtwork from './AuthArtwork.vue';

defineProps({
  title:    { type: String, required: true },
  subtitle: { type: String, default: '' },
  error:    { type: String, default: '' },
  // A longer form (registration): a shorter top, tighter spacing, slightly smaller fields, so there is less to scroll
  compact:  { type: Boolean, default: false },
});
</script>

<style scoped>
.auth { display: flex; flex-direction: column; min-width: 0; }

.auth-hero {
  position: relative;
  display: flex;
  align-items: flex-end;
  min-height: clamp(236px, 34dvh, 300px);
}
.auth-heading { position: relative; width: 100%; max-width: 480px; margin-inline: auto; padding: 24px 24px 60px; color: #fff; }
.auth-brand { margin-bottom: 10px; }
/* The mark is white on the blue (its normal blue would vanish into it) */
.auth-brand :deep(path) { stroke: #fff; }
.auth-brand :deep(circle) { fill: #7DD3FC; }
.auth-title { font-size: 2.125rem; line-height: 1.12; font-weight: 800; letter-spacing: -0.025em; text-shadow: 0 2px 18px rgba(8, 22, 84, 0.45); }
.auth-subtitle { overflow-wrap: anywhere; margin-top: 8px; max-width: 30ch; font-size: 1rem; line-height: 1.5; color: #E0F2FE; text-shadow: 0 1px 10px rgba(8, 22, 84, 0.55); }

/* The white panel rises out of the blue */
.auth-side { position: relative; margin-top: -36px; }
.auth-panel {
  background: #fff;
  border-radius: 36px 36px 0 0;
  box-shadow: 0 -14px 40px -12px rgba(8, 22, 84, 0.35);
  padding: 30px 22px 32px;
}
.auth-form { width: 100%; max-width: 440px; margin-inline: auto; animation: rise 0.45s ease-out both; }
@keyframes rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }

/* A short screen (a phone on its side, or the keyboard open) gives the form the room */
@media (max-height: 560px) and (max-width: 1023.98px) {
  .auth-hero { min-height: 160px; }
  .auth-subtitle { display: none; }
  .auth-heading { padding-bottom: 52px; }
}

/* Large screens: artwork on the left, form on the right */
@media (min-width: 1024px) {
  .auth { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); min-height: calc(100dvh - var(--wm-header-h)); background: #fff; }
  .auth-hero { min-height: 100%; align-items: flex-end; }
  .auth-heading { max-width: 560px; margin: 0; padding: 56px; }
  .auth-brand { margin-bottom: 20px; }
  .auth-title { font-size: 3.25rem; }
  .auth-subtitle { font-size: 1.125rem; margin-top: 14px; }
  .auth-side { margin: 0; display: flex; align-items: center; justify-content: center; }
  .auth-panel { width: 100%; border-radius: 0; box-shadow: none; padding: 48px 40px; }
}

@media (prefers-reduced-motion: reduce) { .auth-form { animation: none; } }

/* ---- Compact: the registration form ---- */
@media (max-width: 1023.98px) {
  .auth.compact .auth-hero { min-height: 142px; }
  .auth.compact .auth-heading { padding: 14px 22px 46px; }
  .auth.compact .auth-brand { display: none; }                 /* the app header already shows the logo */
  .auth.compact .auth-title { font-size: 1.75rem; }
  .auth.compact .auth-subtitle { display: none; }
  .auth.compact .auth-side { margin-top: -30px; }
  .auth.compact .auth-panel { padding: 22px 20px 24px; border-radius: 30px 30px 0 0; }
}
.auth.compact .auth-form :deep(.wm-input) { height: 50px; border-radius: 14px; }
.auth.compact .auth-form :deep(.wm-label) { margin-bottom: 5px; font-size: 0.9375rem; }
.auth.compact .auth-form :deep(.wm-btn-primary) { min-height: 52px; border-radius: 14px; }
.auth.compact .auth-form :deep(.wm-field-hint) { margin-top: 4px; font-size: 0.8125rem; line-height: 1.35; }
.auth.compact .auth-form :deep(.wm-field-error) { margin-top: 4px; }

/* ---- The form's controls, only inside these screens (the rest of the app keeps its own) ---- */
.auth-form :deep(.wm-label) { font-weight: 600; color: #0F172A; margin-bottom: 8px; }
.auth-form :deep(.wm-input) {
  height: 56px;
  border-radius: 16px;
  background-color: #F8FAFC;
  border: 1.5px solid #E2E8F0;
  box-shadow: none;
  transition: border-color 0.18s, box-shadow 0.18s, background-color 0.18s;
}
.auth-form :deep(.wm-input:hover) { border-color: #CBD5E1; }
.auth-form :deep(.wm-input:focus) { background-color: #fff; border-color: #2563EB; box-shadow: 0 0 0 4px rgba(56, 189, 248, 0.28); }
.auth-form :deep(.wm-input[aria-invalid="true"]) { border-color: var(--color-error); }
.auth-form :deep(.wm-input[aria-invalid="true"]:focus) { box-shadow: 0 0 0 4px rgba(185, 28, 28, 0.14); }

/* A small icon inside the email and password boxes */
.auth-form :deep(input.wm-input[autocomplete="email"]),
.auth-form :deep(input.wm-input[autocomplete="current-password"]),
.auth-form :deep(input.wm-input[autocomplete="new-password"]) { padding-left: 48px; background-repeat: no-repeat; background-position: 16px center; background-size: 20px 20px; }
.auth-form :deep(input.wm-input[autocomplete="email"]) {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2364748B' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='3' y='5' width='18' height='14' rx='3'/%3E%3Cpath d='m4 7.5 8 6 8-6'/%3E%3C/svg%3E");
}
.auth-form :deep(input.wm-input[autocomplete="current-password"]),
.auth-form :deep(input.wm-input[autocomplete="new-password"]) {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2364748B' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='4.5' y='10' width='15' height='10' rx='3'/%3E%3Cpath d='M8 10V7.5a4 4 0 0 1 8 0V10'/%3E%3C/svg%3E");
}

.auth-form :deep(.wm-btn-primary) {
  min-height: 56px;
  border-radius: 16px;
  border: 0;
  font-size: 1.0625rem;
  color: #fff;
  background: linear-gradient(135deg, #1235B5 0%, #2563EB 55%, #3B82F6 100%);
  box-shadow: 0 14px 26px -12px rgba(18, 53, 181, 0.75), inset 0 1px 0 rgba(255, 255, 255, 0.28);
  transition: transform 0.12s, box-shadow 0.2s, filter 0.2s;
}
.auth-form :deep(.wm-btn-primary:hover:not(:disabled)) { filter: brightness(1.08); box-shadow: 0 18px 30px -12px rgba(18, 53, 181, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.28); }
.auth-form :deep(.wm-btn-primary:active:not(:disabled)) { transform: scale(0.985); }
.auth-form :deep(.wm-link) { color: #2563EB; display: inline-flex; align-items: center; min-height: 44px; }
.auth-form :deep(input[type="checkbox"]) { accent-color: #2563EB; }
</style>
