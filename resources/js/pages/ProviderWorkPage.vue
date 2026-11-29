<template>
  <div class="wm-container wm-container-sm wm-page !pt-2 lg:!pt-4">
    <EmptyState v-if="!provider" icon="bi-person-x" title="Provider not found" message="This profile doesn’t exist or is no longer available.">
      <router-link to="/browse" class="wm-btn wm-btn-primary !min-h-12">Browse providers</router-link>
    </EmptyState>

    <template v-else>
      <div class="flex items-center justify-between gap-3">
        <router-link :to="`/provider/${provider.id}`" class="wm-link inline-flex min-h-11 items-center gap-1.5 text-[15px] font-medium"><i class="bi bi-arrow-left" aria-hidden="true"></i>Back to profile</router-link>
      </div>
      <div class="mt-1 flex items-center gap-3">
        <UserAvatar :name="name" :src="provider.avatarUrl" :size="48" />
        <div class="min-w-0 flex-1">
          <h1 class="truncate text-[22px] font-bold leading-tight text-ink">{{ name }}</h1>
          <p class="text-[14px] text-muted">{{ count }} {{ count === 1 ? 'job' : 'jobs' }} shared</p>
        </div>
        <div v-if="isOwn && !full" class="flex shrink-0 gap-2">
          <button type="button" class="wm-btn wm-btn-tint !min-h-11 !px-3.5" @click="add(false)"><i class="bi bi-plus-lg" aria-hidden="true"></i> Add work</button>
        </div>
      </div>

      <div v-if="loading && !items.length" class="mt-4 flex flex-col gap-2" aria-busy="true" aria-label="Loading work">
        <div v-for="n in 2" :key="n" class="wm-skeleton h-64 !rounded-xl"></div>
      </div>
      <p v-else-if="failed" class="wm-notice wm-notice-error mt-4" role="alert"><i class="bi bi-wifi-off" aria-hidden="true"></i><span>Their work couldn’t load. <button type="button" class="wm-link" @click="load">Try again</button></span></p>
      <EmptyState v-else-if="!ordered.length" class="mt-4" icon="bi-images" title="No work shared yet" :message="isOwn ? 'Add a finished job and it shows here and on your profile.' : 'This provider hasn’t shared any work yet.'" />

      <!-- Like the Community feed, but only this provider's work: featured projects first -->
      <div v-else class="mt-4 flex flex-col gap-2">
        <WorkPostCard v-for="item in ordered" :key="item.id" :item="item" :provider-name="name" :avatar-url="provider.avatarUrl || ''" :is-own="isOwn"
          @open="view" @edit="edit" @delete="remove" />
      </div>
      <p v-if="ordered.length && !isOwn" class="mt-3 text-center text-[12.5px] text-muted">Photos shared by the provider.</p>
    </template>

    <WorkOverlays v-if="provider" :work="work" :is-own="isOwn" :provider-name="name" />
  </div>
</template>

<script setup>
import { computed, watch } from 'vue';
import { useRoute } from 'vue-router';
import EmptyState from '@/components/EmptyState.vue';
import UserAvatar from '@/components/UserAvatar.vue';
import WorkPostCard from '@/components/work/WorkPostCard.vue';
import WorkOverlays from '@/components/work/WorkOverlays.vue';
import { useProviderWork } from '@/components/work/useProviderWork.js';
import { isOwnProvider } from '@/stores/auth.js';
import { providers } from '@/stores/catalog.js';
import { displayName } from '@/utils/ui.js';

const route = useRoute();
const provider = computed(() => providers.find(p => p.id === Number(route.params.id)));
const name = computed(() => (provider.value ? displayName(provider.value) : ''));
const isOwn = computed(() => !!provider.value && isOwnProvider(provider.value.id));

const work = useProviderWork(() => provider.value, () => isOwn.value);
const { items, loading, failed, featured, recent, full, load, view, add, edit, remove } = work;

const ordered = computed(() => [...featured.value, ...recent.value]);
const count = computed(() => items.value.filter(i => i.status !== 'removed').length);

watch(() => route.params.id, () => window.scrollTo(0, 0));
</script>
