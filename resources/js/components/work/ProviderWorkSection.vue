<template>
  <!-- ============ Featured projects: up to three flagship jobs, swiped one at a time ============ -->
  <section v-if="featured.length || (isOwn && !loading && !failed)" id="projects" class="wm-feed-post px-4 py-4 lg:p-6 scroll-mt-[calc(var(--wm-header-h)+16px)]" aria-labelledby="projects-heading">
    <div class="flex items-center justify-between gap-3">
      <h2 id="projects-heading" class="text-[19px] lg:text-xl font-semibold text-ink">Featured projects</h2>
      <div class="flex shrink-0 items-center gap-2">
        <button v-if="isOwn && featured.length && featured.length < MAX_FEATURED && !full" type="button" class="wm-btn wm-btn-tint !min-h-10 !px-3.5" @click="add(true)">
          <i class="bi bi-plus-lg" aria-hidden="true"></i> Add project
        </button>
        <router-link v-else-if="items.length" :to="allLink" class="wm-link inline-flex min-h-11 items-center gap-1 text-[14px] font-medium">View all<i class="bi bi-chevron-right text-[11px]" aria-hidden="true"></i></router-link>
      </div>
    </div>

    <!-- The owner, before featuring anything: one quiet prompt -->
    <div v-if="isOwn && !featured.length" class="mt-3 flex items-center gap-4 rounded-2xl border-2 border-dashed border-[#F59E0B]/35 bg-[#FFFBEB] p-4">
      <span class="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-[22px] text-[#B45309] shadow-sm" aria-hidden="true"><i class="bi bi-stars"></i></span>
      <div class="min-w-0 flex-1">
        <p class="text-[15px] font-semibold text-ink">Show your flagship jobs</p>
        <p class="text-[13.5px] text-muted">Feature up to {{ MAX_FEATURED }} of your best projects, with up to {{ MAX_FEATURED_PHOTOS }} photos each. They appear first on your profile.</p>
      </div>
      <button type="button" class="wm-btn wm-btn-primary !min-h-11 shrink-0 max-sm:!px-3" :disabled="full" @click="add(true)">
        <i class="bi bi-plus-lg" aria-hidden="true"></i><span class="max-sm:sr-only"> Add project</span>
      </button>
    </div>

    <SnapCarousel v-else class="mt-3" :count="featured.length" label="Featured projects">
      <li v-for="p in featured" :key="p.id" class="shrink-0 snap-start" :class="featured.length === 1 ? 'w-full' : 'w-[86%] sm:w-[62%] lg:w-[calc(50%-6px)]'">
        <WorkCard :item="p" :wide="featured.length === 1" @open="view" />
      </li>
    </SnapCarousel>
  </section>

  <!-- ============ Recent work: everything else, swiped the same way ============ -->
  <section v-if="isOwn || recent.length || loading" id="work" class="wm-feed-post px-4 py-4 lg:p-6 scroll-mt-[calc(var(--wm-header-h)+16px)]" aria-labelledby="work-heading">
    <div class="flex items-center justify-between gap-3">
      <h2 id="work-heading" class="text-[19px] lg:text-xl font-semibold text-ink">
        Recent work<span v-if="recentShown" class="ml-1.5 text-[15px] font-normal text-muted">{{ recentShown }}</span>
      </h2>
      <div class="flex shrink-0 items-center gap-2">
        <button v-if="isOwn && recent.length && !full" type="button" class="wm-btn wm-btn-tint !min-h-10 !px-3.5" @click="add(false)">
          <i class="bi bi-plus-lg" aria-hidden="true"></i> Add work
        </button>
        <router-link v-else-if="recent.length" :to="allLink" class="wm-link inline-flex min-h-11 items-center gap-1 text-[14px] font-medium">View all<i class="bi bi-chevron-right text-[11px]" aria-hidden="true"></i></router-link>
      </div>
    </div>

    <!-- Loading -->
    <ul v-if="loading && !items.length" class="mt-3 flex gap-3 overflow-hidden" aria-busy="true" aria-label="Loading work">
      <li v-for="n in 2" :key="n" class="wm-skeleton aspect-[4/3] w-[78%] shrink-0 !rounded-2xl"></li>
    </ul>

    <p v-else-if="failed" class="mt-3 text-sm text-muted">Their work couldn’t load. <button type="button" class="wm-link" @click="load">Try again</button></p>

    <!-- The owner, before adding anything here -->
    <div v-else-if="isOwn && !recent.length" class="mt-3 flex flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-primary/25 bg-primary-tint/60 px-5 py-7 text-center">
      <span class="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white text-primary text-[22px] shadow-sm" aria-hidden="true"><i class="bi bi-images"></i></span>
      <p class="text-[16px] font-semibold text-ink">Show customers your everyday jobs</p>
      <p class="max-w-[340px] text-[14px] text-muted">A few photos of each finished job help customers choose you. They stay on your profile.</p>
      <button type="button" class="wm-btn wm-btn-primary mt-2 !min-h-11" :disabled="full" @click="add(false)"><i class="bi bi-plus-lg" aria-hidden="true"></i> Add a job</button>
    </div>

    <template v-else>
      <SnapCarousel class="mt-3" :count="visible.length + (hasMore ? 1 : 0)" label="Recent work">
        <li v-for="item in visible" :key="item.id" class="w-[78%] shrink-0 snap-start sm:w-[48%] lg:w-[calc(33.333%-8px)]">
          <WorkCard :item="item" @open="view" />
        </li>
        <!-- More than a row shows: the last slide leads to all of it -->
        <li v-if="hasMore" class="w-[60%] shrink-0 snap-start sm:w-[36%] lg:w-[calc(25%-9px)]">
          <router-link :to="allLink" class="flex aspect-[4/3] w-full flex-col items-center justify-center gap-1 rounded-2xl bg-primary-tint text-primary hover:bg-primary/15">
            <span class="text-[22px] font-bold leading-none">+{{ recent.length - visible.length }}</span>
            <span class="text-[14px] font-semibold">View all work</span>
          </router-link>
        </li>
      </SnapCarousel>
      <p v-if="isOwn && full" class="mt-2 text-[13px] text-muted">You’re showing {{ MAX_ITEMS }} jobs, the most allowed. Delete an older one to add more.</p>
      <p v-if="!isOwn" class="mt-2 text-[12.5px] text-muted">Photos shared by the provider.</p>
    </template>

    <WorkOverlays :work="work" :is-own="isOwn" :provider-name="providerName" />
  </section>
</template>

<script setup>
import { computed } from 'vue';
import SnapCarousel from './SnapCarousel.vue';
import WorkCard from './WorkCard.vue';
import WorkOverlays from './WorkOverlays.vue';
import { useProviderWork, MAX_ITEMS, MAX_FEATURED, MAX_FEATURED_PHOTOS } from './useProviderWork.js';

const ROW = 6;   // how many everyday jobs one row shows before "View all"

const props = defineProps({
  provider: { type: Object, required: true },
  isOwn: { type: Boolean, default: false },
  providerName: { type: String, default: '' },
});

const work = useProviderWork(() => props.provider, () => props.isOwn);
const { items, loading, failed, featured, recent, full, load, view, add } = work;

const recentShown = computed(() => recent.value.filter(i => i.status !== 'removed').length);
const visible = computed(() => recent.value.slice(0, ROW));
const hasMore = computed(() => recent.value.length > ROW);
const allLink = computed(() => `/provider/${props.provider.id}/work`);
</script>
