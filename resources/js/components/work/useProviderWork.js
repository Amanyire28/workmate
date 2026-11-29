import { ref, computed, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { api } from '@/api/client.js';
import { auth } from '@/stores/auth.js';
import { showFlash } from '@/stores/flash.js';

export const MAX_ITEMS = 30;
export const MAX_FEATURED = 3;
export const MAX_FEATURED_PHOTOS = 6;

/**
 * A provider's shared work (featured projects and everyday jobs): loading it, and the viewer, composer and report that go with it.
 * Used by the profile's rows and by the "all work" page, so both behave the same. `provider` and `isOwn` are refs or getters.
 */
export function useProviderWork(provider, isOwn) {
  const router = useRouter();
  const route = useRoute();
  const get = (v) => (typeof v === 'function' ? v() : (v && 'value' in v ? v.value : v));

  const items = ref([]);
  const loading = ref(false);
  const failed = ref(false);
  const viewing = ref(null);
  const composing = ref(false);
  const composeFeatured = ref(false);
  const editing = ref(null);
  const reporting = ref(null);

  const featured = computed(() => items.value.filter(i => i.featured));
  const recent = computed(() => items.value.filter(i => !i.featured));
  const full = computed(() => items.value.length >= MAX_ITEMS);
  // A featured project opens on its own photos; everyday work swipes through all of it
  const viewerItems = computed(() => {
    const item = items.value.find(i => i.id === viewing.value);
    return item && item.featured ? [item] : recent.value;
  });

  async function load() {
    const p = get(provider);
    if (!p) return;
    loading.value = true;
    failed.value = false;
    try {
      // The owner also sees work WorkMate removed, and why
      items.value = (await api(get(isOwn) ? '/me/provider/work' : `/providers/${p.id}/work`)).data;
    } catch {
      failed.value = true;
    } finally {
      loading.value = false;
    }
    syncCount();
  }

  watch(() => [get(provider) && get(provider).id, get(isOwn)], () => { items.value = []; load(); }, { immediate: true });

  /** Keeps the "N work" line on provider cards right without reloading the catalogue */
  function syncCount() {
    const p = get(provider);
    if (p) p.workCount = items.value.filter(i => i.status !== 'removed').length;
  }

  function view(item) { viewing.value = item.id; }

  function add(asFeatured) {
    if (!auth.user || !auth.user.email_verified) {
      showFlash('Confirm your email address first. Use the link we sent you.', 'error');
      return;
    }
    editing.value = null;
    composeFeatured.value = asFeatured;
    composing.value = true;
  }

  function edit(item) {
    viewing.value = null;
    editing.value = item;
    composeFeatured.value = !!item.featured;
    composing.value = true;
  }

  function saved(item, created) {
    if (created) items.value = [item, ...items.value];
    else items.value = items.value.map(i => (i.id === item.id ? item : i));
    syncCount();
  }

  async function remove(item) {
    if (!window.confirm(item.featured ? 'Delete this project from your profile?' : 'Delete this work from your profile?')) return;
    try {
      await api(`/me/provider/work/${item.id}`, { method: 'DELETE' });
      items.value = items.value.filter(i => i.id !== item.id);
      // A deleted project closes its viewer; everyday work moves on to the next job
      if (item.featured || !recent.value.length) viewing.value = null;
      syncCount();
      showFlash(item.featured ? 'Project deleted.' : 'Work deleted.');
    } catch (e) {
      showFlash(e.message, 'error');
    }
  }

  function report(item) {
    if (!auth.user) {
      router.push({ path: '/sign-in', query: { redirect: route.fullPath } });
      return;
    }
    viewing.value = null;
    reporting.value = item;
  }

  return { items, loading, failed, viewing, composing, composeFeatured, editing, reporting, featured, recent, full, viewerItems, load, view, add, edit, saved, remove, report };
}
