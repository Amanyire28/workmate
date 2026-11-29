<template>
  <!-- The photo viewer, the add/edit form and the report sheet for a provider's work (shared by the profile and the "all work" page) -->
  <WorkViewer :open="!!work.viewing.value" :items="work.viewerItems.value" :start-id="work.viewing.value || ''" :is-own="isOwn" :can-report="!isOwn" :provider-name="providerName"
    @close="work.viewing.value = null" @edit="work.edit" @delete="work.remove" @report="work.report" />
  <WorkComposer v-if="isOwn" :open="work.composing.value" :item="work.editing.value" :featured="work.composeFeatured.value" :can-feature="work.featured.value.length < MAX_FEATURED"
    @close="work.composing.value = false; work.editing.value = null" @saved="work.saved" />
  <ReportSheet v-if="!isOwn" :open="!!work.reporting.value" about="work" :work-id="work.reporting.value && work.reporting.value.id" @close="work.reporting.value = null" />
</template>

<script setup>
import WorkViewer from './WorkViewer.vue';
import WorkComposer from './WorkComposer.vue';
import ReportSheet from '@/components/ReportSheet.vue';
import { MAX_FEATURED } from './useProviderWork.js';

defineProps({
  work:         { type: Object, required: true },   // what useProviderWork returned
  isOwn:        { type: Boolean, default: false },
  providerName: { type: String, default: '' },
});
</script>
