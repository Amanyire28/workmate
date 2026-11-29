<template>
  <Teleport to="body">
    <div
      v-if="show"
      class="fixed inset-0 z-[150] overflow-y-auto overscroll-contain bg-gradient-to-b from-[#EAF3FF] via-white to-white"
      role="dialog"
      aria-modal="true"
      :aria-labelledby="headingId"
    >
      <div class="mx-auto flex min-h-full w-full max-w-lg flex-col px-5 pt-[calc(24px+env(safe-area-inset-top,0px))] pb-[calc(24px+var(--wm-safe-bottom,0px))]">
        <div class="flex items-center justify-between gap-3">
          <AppLogo />
        </div>

        <!-- Updated documents, for someone who already has an account -->
        <section class="mt-8 flex flex-1 flex-col">
          <h1 :id="headingId" ref="heading" tabindex="-1" class="wm-h1 focus:outline-none">{{ isUpdate ? 'We’ve updated our terms' : 'Before you start' }}</h1>
          <p class="wm-lead mt-2">
            {{ isUpdate ? 'Please read what changed and agree to continue using WorkMate.' : 'Please read and agree to how WorkMate works. Tap a document to read it in full.' }}
          </p>

          <ul class="mt-5 flex flex-col gap-3">
            <li v-for="d in mainDocuments" :key="d.key" class="wm-card !p-4">
              <p class="flex flex-wrap items-baseline justify-between gap-2">
                <span class="text-[15px] font-semibold text-ink">{{ d.title }}</span>
                <span class="wm-meta">Version {{ d.version }}</span>
              </p>
              <p class="mt-1 text-[14px] text-ink-soft">{{ isUpdate && d.change_note ? d.change_note : d.summary }}</p>
              <router-link :to="`/legal/${d.key}`" class="wm-link mt-2 inline-flex min-h-11 items-center gap-1 text-[14px] font-medium">Read the {{ shortName(d) }}<i class="bi bi-chevron-right" aria-hidden="true"></i></router-link>
            </li>
          </ul>

          <div v-if="otherDocuments.length" class="mt-4">
            <p class="wm-meta font-medium">{{ mainDocuments.length ? 'These are part of the agreement too:' : 'Please read:' }}</p>
            <ul class="mt-1 flex flex-col">
              <li v-for="d in otherDocuments" :key="d.key">
                <router-link :to="`/legal/${d.key}`" class="wm-link inline-flex min-h-11 items-center gap-1 text-[14px]">
                  {{ d.title }}<span v-if="isUpdate && d.change_note" class="text-muted"> · {{ d.change_note }}</span>
                </router-link>
              </li>
            </ul>
          </div>

          <label class="mt-5 flex items-start gap-3 rounded-2xl border border-line bg-white p-4">
            <input v-model="agreed" type="checkbox" class="mt-0.5 h-5 w-5 shrink-0 accent-[#1769D2]" />
            <span class="text-[14px] text-ink">
              I am {{ appSettings.minimumAge }} or older. I agree to the {{ agreementNames }}, and I have read the Privacy Policy.
            </span>
          </label>

          <p v-if="error" class="wm-notice wm-notice-error mt-3" role="alert"><i class="bi bi-exclamation-circle" aria-hidden="true"></i><span>{{ error }}</span></p>

          <div class="mt-auto flex flex-col gap-2 pt-6">
            <button type="button" class="wm-btn wm-btn-primary wm-btn-lg wm-btn-block" :disabled="!agreed || busy" @click="agree">
              {{ busy ? 'Saving…' : 'I agree' }}
            </button>
            <button v-if="auth.user" type="button" class="wm-btn wm-btn-ghost wm-btn-block" :disabled="busy" @click="leave">Not now, sign me out</button>
          </div>
        </section>

      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted, useId } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import AppLogo from './AppLogo.vue';
import { auth, loadSession, signOut } from '@/stores/auth.js';
import { appSettings } from '@/stores/catalog.js';
import { refreshPush } from '@/stores/push.js';
import { legal, loadLegalDocuments, acceptDocuments, legalGate } from '@/stores/legal.js';

/**
 * Shown over the app only to someone who already has an account and has new or materially changed documents to agree to.
 * A new person agrees once, with the box on the registration form (which records every document), so nobody is stopped
 * before they can browse, and there are no steps to go through.
 * Reading a document (/legal/…) shows that page; coming back returns here.
 */
const route = useRoute();
const router = useRouter();
const headingId = useId();
const heading = ref(null);

const checked = ref(false);
const flow = ref(null);        // { account, documents, isUpdate } while showing
const agreed = ref(false);
const busy = ref(false);
const error = ref('');

const isUpdate = computed(() => !!flow.value?.isUpdate);
const documents = computed(() => flow.value?.documents || []);

const MAIN = ['terms', 'privacy', 'provider'];
const mainDocuments = computed(() => documents.value.filter(d => MAIN.includes(d.key)));
const otherDocuments = computed(() => documents.value.filter(d => !MAIN.includes(d.key)));
const agreementNames = computed(() => {
  const names = documents.value.filter(d => d.key !== 'privacy').map(d => d.title.replace(/^WorkMate /, ''));
  if (!names.length) return 'updated documents';
  return names.length === 1 ? names[0] : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
});

const shortName = (d) => (d.key === 'terms' ? 'Terms' : d.key === 'privacy' ? 'Privacy Policy' : d.title);

// Out of the way while reading a document, and in the admin area
const show = computed(() => !!flow.value && !route.path.startsWith('/legal') && route.meta.layout !== 'admin');

function decide() {
  if (busy.value) return;
  if (!appSettings.askLegal || !legal.loaded || !['ready', 'unavailable'].includes(auth.status)) {
    flow.value = null;
    return;
  }
  // Already part-way through: keep going
  if (flow.value && flow.value.account === !!auth.user) return;

  // Only signed-in people with something new to agree to; nobody who is just browsing is stopped
  if (!auth.user) { flow.value = null; return; }
  const pending = auth.user.legal_pending || [];
  if (!pending.length) { flow.value = null; return; }
  flow.value = { account: true, isUpdate: pending.every(d => d.is_update), documents: pending };
  agreed.value = false;
  error.value = '';
}

async function focusHeading() {
  await nextTick();
  heading.value?.focus?.();
}

async function agree() {
  busy.value = true;
  error.value = '';
  try {
    await acceptDocuments(documents.value.map(d => d.version_id));
    busy.value = false;
    finish();
  } catch (e) {
    busy.value = false;
    error.value = e.message || 'That didn’t save. Check your connection and try again.';
    // A document changed meanwhile: show the latest
    if (e.code === 'legal_version_not_current') {
      await loadSession({ force: true });
      flow.value = null;
      decide();
    }
  }
}

function finish() {
  flow.value = null;
  document.documentElement.style.overflow = '';
}

async function leave() {
  await signOut().catch(() => {});
  flow.value = null;
  router.push('/');
}

watch(show, (open) => {
  legalGate.open = open;
  document.documentElement.style.overflow = open ? 'hidden' : '';
  if (open) focusHeading();
});

watch(() => [auth.status, auth.user?.id, (auth.user?.legal_pending || []).length, legal.loaded, appSettings.askLegal], () => {
  if (flow.value && flow.value.account !== !!auth.user) flow.value = null;
  decide();
});

// A device allowed notifications before signing in: link it to the account
watch(() => auth.user?.id, (id) => { if (id) refreshPush(); });

onMounted(async () => {
  await Promise.allSettled([loadSession(), loadLegalDocuments()]);
  checked.value = true;
  decide();
});
</script>
