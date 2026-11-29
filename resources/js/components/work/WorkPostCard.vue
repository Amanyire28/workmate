<template>
  <!-- One job as a post, in the same flat style as the Community feed: who shared it and when, the words, then the photos (inset from the edges) -->
  <article class="wm-feed-post" :aria-labelledby="`${uid}-title`">
    <p v-if="item.status === 'removed'" class="wm-notice wm-notice-warning !m-0 !rounded-none">
      <i class="bi bi-eye-slash" aria-hidden="true"></i>
      <span><strong class="font-semibold">WorkMate removed this.</strong> Only you can see it<template v-if="item.removed_reason">. Reason: {{ item.removed_reason }}</template></span>
    </p>

    <header class="flex items-start gap-2.5 px-4 pt-3">
      <UserAvatar :name="providerName" :src="avatarUrl" :size="40" />
      <div class="min-w-0 flex-1">
        <p class="truncate text-[15px] font-semibold leading-tight text-ink">{{ providerName }}</p>
        <p class="mt-0.5 truncate text-[12.5px] text-muted">
          <template v-if="item.category_name">{{ item.category_name }} · </template>
          <template v-if="item.area_name">{{ item.area_name }} · </template>
          <template v-if="item.done_on">{{ monthLabel(item.done_on) }}</template>
        </p>
      </div>
      <span v-if="item.featured" class="mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[11.5px] font-semibold text-[#92400E]">
        <i class="bi bi-star-fill text-[10px]" aria-hidden="true"></i>Featured
      </span>
    </header>

    <div class="px-4 pt-2">
      <h2 :id="`${uid}-title`" class="text-[16px] font-semibold leading-snug text-ink">{{ item.title }}</h2>
      <p v-if="item.description" class="mt-1 whitespace-pre-line text-[15px] leading-relaxed text-ink/85">{{ item.description }}</p>
    </div>

    <div v-if="item.photos.length" class="mx-3 mt-2.5 overflow-hidden rounded-xl" :class="item.photos.length > 1 ? 'grid grid-cols-2 gap-0.5' : ''">
      <button v-for="(m, i) in shown" :key="m.id || i" type="button" class="relative block w-full overflow-hidden bg-[#E2E8F0] focus-visible:outline-offset-[-3px]"
        :class="tile(i)" :style="item.photos.length === 1 ? { aspectRatio: ratio } : null" :aria-label="`Open photo ${i + 1} of ${item.photos.length}`" @click="$emit('open', item)">
        <img v-if="item.photos.length === 1" :src="m.thumb_url" alt="" aria-hidden="true" class="wm-media-backdrop" loading="lazy" decoding="async" />
        <img :src="m.thumb_url" :width="m.width || undefined" :height="m.height || undefined" alt="" loading="lazy" decoding="async" class="relative h-full w-full" :class="item.photos.length === 1 ? 'object-contain' : 'object-cover'" />
        <span v-if="i === shown.length - 1 && hidden" class="absolute inset-0 flex items-center justify-center bg-ink/50 text-2xl font-semibold text-white">+{{ hidden }}</span>
      </button>
    </div>

    <div v-if="isOwn" class="mt-2 flex flex-wrap gap-2 border-t border-line/60 px-3 py-2">
      <button v-if="item.status !== 'removed'" type="button" class="wm-btn wm-btn-ghost !min-h-11" @click="$emit('edit', item)"><i class="bi bi-pencil" aria-hidden="true"></i>Edit</button>
      <button type="button" class="wm-btn wm-btn-ghost !min-h-11 text-[#B91C1C]" @click="$emit('delete', item)"><i class="bi bi-trash3" aria-hidden="true"></i>Delete</button>
    </div>
    <div v-else class="pb-3"></div>
  </article>
</template>

<script setup>
import { computed, useId } from 'vue';
import UserAvatar from '@/components/UserAvatar.vue';

const props = defineProps({
  item:         { type: Object, required: true },
  providerName: { type: String, default: '' },
  avatarUrl:    { type: String, default: '' },
  isOwn:        { type: Boolean, default: false },
});
defineEmits(['open', 'edit', 'delete']);

const uid = useId();
const shown = computed(() => props.item.photos.slice(0, 4));
const hidden = computed(() => Math.max(0, props.item.photos.length - 4));
const ratio = computed(() => {
  const m = props.item.photos[0];
  const r = m && m.width && m.height ? m.width / m.height : 4 / 3;
  return String(Math.min(16 / 9, Math.max(4 / 5, r)));
});
function tile(i) {
  const n = props.item.photos.length;
  if (n === 1) return 'max-h-[min(70vh,560px)]';
  if (n === 3 && i === 0) return 'row-span-2 h-full';
  return 'aspect-square';
}
function monthLabel(ym) {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
}
</script>
