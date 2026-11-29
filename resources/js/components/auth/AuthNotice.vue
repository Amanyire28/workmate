<template>
  <!-- A result shown on its own page (for example, what happened when someone opened the confirmation link in their email).
       Same look as the sign-in screens: a glossy sphere with the icon, soft depth, generous rounding. -->
  <div class="notice" :class="`is-${tone}`" role="status">
    <span class="sphere" aria-hidden="true"><i :class="['bi', icon]"></i></span>
    <p class="text"><slot /></p>
  </div>
</template>

<script setup>
defineProps({
  tone: { type: String, default: 'success' },   // success | warning | error
  icon: { type: String, default: 'bi-check-lg' },
});
</script>

<style scoped>
.notice {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  border-radius: 22px;
  font-size: 1rem;
  line-height: 1.45;
  font-weight: 500;
  box-shadow: 0 14px 28px -16px rgba(18, 53, 181, 0.55);
}
.text { min-width: 0; overflow-wrap: anywhere; }
.sphere {
  flex: none;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  font-size: 1.25rem;
  color: #fff;
  background:
    radial-gradient(38% 28% at 32% 22%, rgba(255, 255, 255, 0.75), rgba(255, 255, 255, 0) 70%),
    radial-gradient(circle at 34% 30%, #7DD3FC 0%, #2563EB 55%, #0B1F6E 120%);
  box-shadow: inset -3px -5px 10px rgba(8, 22, 84, 0.4), 0 6px 14px -6px rgba(8, 22, 84, 0.6);
}
.is-success { color: #fff; background: linear-gradient(135deg, #1235B5 0%, #2563EB 60%, #3B82F6 100%); }
.is-warning { color: #7C2D12; background: #FFF7ED; border: 1px solid #FED7AA; box-shadow: none; }
.is-warning .sphere { background: radial-gradient(38% 28% at 32% 22%, rgba(255, 255, 255, 0.7), rgba(255, 255, 255, 0) 70%), radial-gradient(circle at 34% 30%, #FDBA74 0%, #EA580C 60%, #9A3412 120%); }
.is-error { color: #7F1D1D; background: #FEF2F2; border: 1px solid #FECACA; box-shadow: none; }
.is-error .sphere { background: radial-gradient(38% 28% at 32% 22%, rgba(255, 255, 255, 0.7), rgba(255, 255, 255, 0) 70%), radial-gradient(circle at 34% 30%, #FCA5A5 0%, #DC2626 60%, #7F1D1D 120%); }
</style>
