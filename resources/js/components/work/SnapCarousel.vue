<template>
  <!-- A row you swipe sideways, one item at a time, with a small row of dots beneath it showing where you are.
       Put each item in an <li> in the default slot. The dots appear only when there is more than one item AND the row really scrolls
       (on a wide screen two items may both be in view, and then there is nothing to page through). -->
  <div>
    <ul ref="track" class="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" :aria-label="label" role="list" @scroll.passive="onScroll">
      <slot />
    </ul>
    <div v-if="count > 1 && scrollable" class="mt-2 flex items-center justify-center" role="group" :aria-label="`${label}: choose an item`">
      <button v-for="n in count" :key="n" type="button" class="group flex h-6 min-w-[22px] items-center justify-center focus:outline-none" :aria-label="`Show item ${n} of ${count}`" :aria-current="n - 1 === active ? 'true' : undefined" @click="go(n - 1)">
        <span class="block h-2 rounded-full transition-all duration-200 group-focus-visible:ring-2 group-focus-visible:ring-primary" :class="n - 1 === active ? 'w-5 bg-primary' : 'w-2 bg-[#CBD5E1] group-hover:bg-[#94A3B8]'"></span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick, watch } from 'vue';

const props = defineProps({
  count: { type: Number, required: true },       // how many items are in the slot
  label: { type: String, default: 'Items' },
});

const track = ref(null);
const active = ref(0);
const scrollable = ref(false);
let frame = 0;

function items() {
  return track.value ? Array.from(track.value.children) : [];
}

/** Which item is at the left edge now (the last one when the row has been swiped all the way to the end) */
function measure() {
  const el = track.value;
  const list = items();
  if (!el || !list.length) { active.value = 0; scrollable.value = false; return; }
  scrollable.value = el.scrollWidth > el.clientWidth + 2;
  if (!scrollable.value) { active.value = 0; return; }
  if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 2) { active.value = list.length - 1; return; }
  const origin = list[0].offsetLeft;
  let best = 0;
  let bestDistance = Infinity;
  list.forEach((child, i) => {
    const d = Math.abs(child.offsetLeft - origin - el.scrollLeft);
    if (d < bestDistance) { best = i; bestDistance = d; }
  });
  active.value = best;
}

function onScroll() {
  if (frame) return;
  frame = requestAnimationFrame(() => { frame = 0; measure(); });
}

function go(i) {
  const el = track.value;
  const child = items()[i];
  if (!el || !child) return;
  // Scrolls the row only, never the page
  el.scrollTo({ left: child.offsetLeft - items()[0].offsetLeft, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  active.value = i;
}

onMounted(() => { measure(); window.addEventListener('resize', measure); });
onBeforeUnmount(() => { window.removeEventListener('resize', measure); if (frame) cancelAnimationFrame(frame); });
watch(() => props.count, async () => { await nextTick(); measure(); });
</script>
