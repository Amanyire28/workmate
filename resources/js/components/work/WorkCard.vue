<template>
  <!-- One job in a swipe row: its photos as a mosaic, then the title, place and month. Tapping opens the photo viewer. -->
  <button type="button" class="group block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-2xl"
    :aria-label="`${item.title}${item.photos.length > 1 ? `, ${item.photos.length} photos` : ''}`" @click="$emit('open', item)">
    <!-- However many photos: one fills the card, two sit side by side, three or more show one large and two small, the rest counted -->
    <div class="relative grid gap-[3px] overflow-hidden rounded-2xl bg-[#E2E8F0]" :class="[mosaic, wide ? 'aspect-[16/9]' : 'aspect-[4/3]']">
      <img :src="item.photos[0] && item.photos[0].thumb_url" alt="" loading="lazy" decoding="async"
        class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        :class="[item.photos.length >= 3 ? 'col-span-2 row-span-2' : '', { 'opacity-40 grayscale': item.status === 'removed' }]" />
      <img v-for="(ph, i) in item.photos.slice(1, 3)" :key="i" :src="ph.thumb_url" alt="" loading="lazy" decoding="async"
        class="h-full w-full object-cover" :class="{ 'opacity-40 grayscale': item.status === 'removed' }" />
      <span v-if="item.photos.length > 3" class="pointer-events-none absolute bottom-0 right-0 flex h-1/2 w-1/3 items-center justify-center bg-black/45 text-[18px] font-semibold text-white">
        +{{ item.photos.length - 3 }}
      </span>
      <span v-if="item.featured" class="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-[11.5px] font-semibold text-[#B45309] shadow-sm">
        <i class="bi bi-star-fill text-[10px]" aria-hidden="true"></i>Featured
      </span>
      <span v-if="item.status === 'removed'" class="absolute right-2 top-2 rounded-full bg-[#B91C1C] px-2 py-0.5 text-[11px] font-semibold text-white">Removed</span>
    </div>
    <p class="mt-2.5 line-clamp-1 text-[16px] font-semibold text-ink group-hover:text-primary">{{ item.title }}</p>
    <p class="mt-0.5 flex flex-wrap gap-x-2.5 text-[13px] text-muted">
      <span v-if="item.area_name"><i class="bi bi-geo-alt" aria-hidden="true"></i> {{ item.area_name }}</span>
      <span v-if="item.done_on">{{ monthLabel(item.done_on) }}</span>
      <span v-if="item.photos.length > 1"><i class="bi bi-images" aria-hidden="true"></i> {{ item.photos.length }} photos</span>
    </p>
    <p v-if="item.description" class="mt-1 line-clamp-2 text-[14px] leading-snug text-[#475569]">{{ item.description }}</p>
  </button>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  item: { type: Object, required: true },
  wide: { type: Boolean, default: false },   // a wider picture (16:9) for a lone item
});
defineEmits(['open']);

const mosaic = computed(() => {
  const n = props.item.photos.length;
  if (n >= 3) return 'grid-cols-3 grid-rows-2';
  return n === 2 ? 'grid-cols-2' : 'grid-cols-1';
});

function monthLabel(ym) {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
}
</script>
