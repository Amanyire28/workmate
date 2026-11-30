<template>
  <div>
    <div v-if="!provider" class="wm-container wm-container-md wm-page !pt-3 lg:!pt-6">
      <EmptyState
        icon="bi-person-x"
        title="Provider not found"
        message="This profile doesn’t exist or is no longer available."
      >
        <router-link to="/browse" class="wm-btn wm-btn-primary !min-h-12">Browse providers</router-link>
      </EmptyState>
    </div>

    <template v-else>
      <!-- Identity: the cover runs full width under the top bar; the details stay centred -->
      <section class="bg-white border-b border-line" aria-labelledby="provider-name">
        <ProviderCover :provider="provider" :editable="isOwn" />
        <div class="wm-container wm-container-md pb-5 lg:pb-6 flex flex-col items-center text-center sm:flex-row sm:items-start sm:text-left gap-3 sm:gap-5">
          <!-- The photo overlaps the bottom of the cover -->
          <span class="relative -mt-12 lg:-mt-14 shrink-0 rounded-full bg-white p-1 shadow-[0_6px_18px_rgba(15,23,42,0.15)]">
            <UserAvatar :name="name" :src="provider.avatarUrl" :size="96" class="lg:!w-28 lg:!h-28 lg:!text-[40px]" />
          </span>
          <div class="min-w-0 flex flex-col gap-2 items-center sm:items-start sm:pt-3">
            <h1 id="provider-name" class="text-2xl lg:text-[30px] font-bold leading-tight text-ink">
              {{ name }}
              <VerifiedBadge :provider="provider" class="text-[0.8em] ml-0.5" />
            </h1>
            <p v-if="provider.businessName" class="wm-meta -mt-1">{{ provider.name }}</p>
            <p class="text-[15px] text-ink">{{ tradeLabel(provider, 99) }}</p>
            <span v-if="provider.isSample" class="wm-pill wm-pill-neutral" title="An invented example profile">
              Sample profile
            </span>
            <p class="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1 text-sm text-muted">
              <span class="inline-flex items-center gap-1"><i class="bi bi-geo-alt" aria-hidden="true"></i>{{ provider.area }}</span>
              <span v-if="provider.rating" class="inline-flex items-center gap-1">
                <i class="bi bi-star-fill text-[#D97706]" aria-hidden="true"></i>
                <span class="font-semibold text-ink">{{ provider.rating }}</span>
                <span>· {{ provider.reviewCount }} reviews</span>
              </span>
              <span class="inline-flex items-center gap-1">
                <i :class="['bi', typeIcon]" aria-hidden="true"></i>{{ providerTypeLabels[provider.type] }}
              </span>
            </p>
            <div class="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1.5 mt-1">
              <AvailabilityBadge :provider="provider" show-detail />
              <PresenceLabel :presence="provider.presence" />
            </div>
            <!-- Phones: the two ways to reach them sit here, small and side by side (large screens keep them in the side card) -->
            <div v-if="!isOwn" class="mt-2 flex w-full flex-row gap-2 sm:w-[360px] lg:hidden">
              <span v-if="provider.workStatus === 'paused'" class="wm-btn wm-btn-primary !min-h-11 !px-3 !text-[14.5px] min-w-0 flex-[3] whitespace-normal leading-tight opacity-50 pointer-events-none" aria-disabled="true">Bookings paused</span>
              <router-link v-else :to="`/provider/${provider.id}/request`" class="wm-btn wm-btn-primary !min-h-11 !px-3 !text-[14.5px] min-w-0 flex-[3] whitespace-normal text-center leading-tight">
                {{ provider.workStatus === 'busy' ? 'Book for Later' : 'Request this service' }}
              </router-link>
              <router-link :to="`/messages/${provider.id}`" class="wm-btn wm-btn-secondary !min-h-11 !px-3 !text-[14.5px] min-w-0 flex-[2] whitespace-normal leading-tight">
                <i class="bi bi-chat-dots" aria-hidden="true"></i> Message
              </router-link>
            </div>
          </div>
        </div>
      </section>

      <!-- Flat bands like the Community feed: no floating cards, a slim strip of page between sections -->
      <div class="wm-container wm-container-md wm-page !pt-2 lg:!pt-4">
        <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-2 lg:gap-x-4 lg:gap-y-3">

          <!-- Action panel: after identity on mobile, sticky right column on desktop -->
          <aside
            class="wm-feed-post px-4 py-4 lg:p-6 lg:col-start-2 lg:row-start-1 lg:row-span-4 lg:self-start lg:sticky lg:top-[calc(var(--wm-header-h)+24px)]"
            :class="!isOwn && !hireOpen ? 'max-lg:!py-1' : ''"
            aria-label="Hire this provider"
          >
            <!-- Phones: the starting price and availability are folded until the visitor asks (always shown on large screens); the buttons below stay in view -->
            <button type="button" class="flex min-h-10 w-full items-center justify-between gap-3 text-left text-[14.5px] font-semibold text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:hidden"
              :aria-expanded="hireOpen ? 'true' : 'false'" aria-controls="hire-details" @click="hireOpen = !hireOpen">
              <span>{{ provider.priceFrom ? 'Starting price & availability' : 'Availability' }}</span>
              <i :class="['bi text-[15px] text-muted', hireOpen ? 'bi-chevron-up' : 'bi-chevron-down']" aria-hidden="true"></i>
            </button>
            <div id="hire-details" class="flex flex-col gap-3" :class="hireOpen ? 'mt-2' : 'max-lg:hidden'">
              <dl class="flex flex-col gap-3">
                <div v-if="provider.priceFrom">
                  <dt class="wm-meta">Starting price</dt>
                  <dd class="text-lg font-semibold text-ink">
                    {{ formatPrice(provider.priceFrom) }}
                    <span class="text-sm font-normal text-muted">/ {{ provider.priceBasis }}</span>
                  </dd>
                </div>
                <div>
                  <dt class="wm-meta">Availability</dt>
                  <dd class="mt-1 flex flex-col items-start gap-1.5">
                    <AvailabilityBadge :provider="provider" show-detail />
                  </dd>
                </div>
              </dl>
              <div class="flex flex-col gap-1.5">
                <!-- What that means for the customer, in one line -->
                <span v-if="provider.workStatus === 'busy'" class="text-[13px] text-[#475569]">Currently working on another assignment. You can still book this provider for a later date.</span>
                <span v-else-if="workInfo" class="text-[13px] text-[#475569]">{{ workInfo.text }}</span>
                <span v-if="provider.availability" class="text-sm text-ink">{{ provider.availability }}</span>
              </div>
            </div>

            <!-- Your own profile: how customers see it, with your tools instead of theirs -->
            <div v-if="isOwn" class="mt-4 flex flex-col gap-2">
              <p class="wm-notice wm-notice-info !text-[13px]">
                <i class="bi bi-person-badge" aria-hidden="true"></i><span>This is your profile, as customers see it.</span>
              </p>
              <router-link to="/account" class="wm-btn wm-btn-primary wm-btn-lg wm-btn-block">
                <i class="bi bi-pencil" aria-hidden="true"></i> Edit your profile
              </router-link>
              <router-link to="/activity?tab=received" class="wm-btn wm-btn-secondary wm-btn-lg wm-btn-block">
                <i class="bi bi-inbox" aria-hidden="true"></i> Requests you’ve received
              </router-link>
            </div>
            <div v-else class="mt-4 flex flex-col gap-2 max-lg:hidden">
              <span v-if="provider.workStatus === 'paused'" class="wm-btn wm-btn-primary wm-btn-lg wm-btn-block opacity-50 pointer-events-none" aria-disabled="true">
                Bookings paused
              </span>
              <router-link v-else :to="`/provider/${provider.id}/request`" class="wm-btn wm-btn-primary wm-btn-lg wm-btn-block">
                {{ provider.workStatus === 'busy' ? 'Book for Later' : 'Request this service' }}
              </router-link>
              <router-link :to="`/messages/${provider.id}`" class="wm-btn wm-btn-secondary wm-btn-lg wm-btn-block">
                <i class="bi bi-chat-dots" aria-hidden="true"></i> Message
              </router-link>
            </div>

            <p class="wm-notice wm-notice-warning mt-4 !text-[13px]" :class="hireOpen ? '' : 'max-lg:hidden'">
              <i class="bi bi-shield-exclamation" aria-hidden="true"></i>
              <span>Agree the price in WorkMate chat. Don’t pay before the work is agreed, and never send money to someone you haven’t met.</span>
            </p>
          </aside>

          <!-- The owner: a suggestion for their profile, while it applies -->
          <SuggestionCard v-if="isOwn" page="provider" class="!rounded-none !border-x-0 !bg-white !shadow-none !backdrop-blur-none max-sm:-mx-4 sm:!rounded-xl sm:!border-x" />

          <!-- What they do and usually charge, then their work -->
          <ProviderServicesSection :provider="provider" :is-own="isOwn" />
          <ProviderWorkSection :provider="provider" :is-own="isOwn" :provider-name="name" />

          <!-- About -->
          <section class="wm-feed-post px-4 py-4 lg:p-6 flex flex-col gap-6" aria-label="About this provider">
            <div>
              <h2 class="text-[19px] lg:text-xl font-semibold text-ink">About</h2>
              <p class="mt-2 text-[15px] leading-relaxed text-ink/85">{{ provider.description }}</p>
            </div>

            <hr class="wm-divider" />

            <div>
              <h2 class="text-[19px] lg:text-xl font-semibold text-ink">Services</h2>
              <ul class="mt-3 flex flex-wrap gap-2">
                <li v-for="id in provider.services" :key="id">
                  <router-link :to="{ path: '/browse', query: { category: id } }" class="wm-tag gap-1.5 hover:bg-primary/15">
                    <i :class="['bi', categoryIcon(id)]" aria-hidden="true"></i>{{ categoryLabel(id) }}
                  </router-link>
                </li>
              </ul>
            </div>

            <hr class="wm-divider" />

            <div>
              <h2 class="text-[19px] lg:text-xl font-semibold text-ink">Skills</h2>
              <ul class="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
                <li v-for="skill in provider.skills" :key="skill" class="flex items-start gap-2 text-[15px] text-ink">
                  <i class="bi bi-check2 text-primary mt-0.5" aria-hidden="true"></i>{{ skill }}
                </li>
              </ul>
            </div>
          </section>

          <!-- Recent jobs & client feedback -->
          <section class="wm-feed-post px-4 py-4 lg:p-6" aria-labelledby="recent-jobs-heading">
            <h2 id="recent-jobs-heading" class="text-[19px] lg:text-xl font-semibold text-ink">Customer reviews</h2>

            <template v-if="summary">
              <p class="wm-meta mt-1">Feedback from the {{ summary.count }} most recent clients</p>

              <dl class="mt-4 grid grid-cols-2 gap-3">
                <div class="rounded-2xl bg-success/8 px-4 py-3">
                  <dt class="wm-meta">Would hire again</dt>
                  <dd class="text-xl font-bold text-success">{{ summary.hireAgainPercent }}%</dd>
                  <dd class="wm-meta">{{ summary.hireAgainCount }} of {{ summary.count }} clients</dd>
                </div>
                <div class="rounded-2xl bg-primary/8 px-4 py-3">
                  <dt class="wm-meta">Client satisfaction</dt>
                  <dd class="text-xl font-bold text-ink">{{ summary.averageSatisfaction }}<span class="text-sm font-medium text-muted"> / 5</span></dd>
                  <dd class="wm-meta">{{ satisfactionLabels[Math.round(summary.averageSatisfaction)] }} on average</dd>
                </div>
              </dl>

              <ul class="mt-5 flex flex-col divide-y divide-line">
                <li v-for="r in reviews" :key="r.id" class="py-4 first:pt-0 last:pb-0">
                  <div class="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                    <h3 class="text-[15px] font-semibold text-ink">{{ r.jobTitle }}</h3>
                    <!-- Only the positive is shown: a "wouldn't hire again" tag adds little to the stars and the written comment -->
                    <span v-if="r.wouldHireAgain" class="wm-pill wm-pill-plain wm-pill-success">
                      <i class="bi bi-hand-thumbs-up-fill" aria-hidden="true"></i>
                      Would hire again
                    </span>
                  </div>
                  <p class="wm-meta mt-0.5">{{ r.clientName }} · {{ r.area }} · {{ r.completedAt }}</p>
                  <p class="mt-2 flex items-center gap-2 text-sm">
                    <span class="text-[#D97706] tracking-tight" aria-hidden="true">
                      <i v-for="n in 5" :key="n" :class="['bi', n <= r.rating ? 'bi-star-fill' : 'bi-star']"></i>
                    </span>
                    <span class="font-medium text-ink">{{ satisfactionLabels[r.rating] }}</span>
                    <span class="sr-only">, {{ r.rating }} out of 5</span>
                  </p>
                  <p class="mt-1.5 text-[15px] text-ink/85">“{{ r.comment }}”</p>
                </li>
              </ul>
            </template>
            <p v-else class="mt-2 text-sm text-muted">No completed jobs on WorkMate yet.</p>
          </section>

          <!-- Community: what they share themselves, separate from jobs done through WorkMate -->
          <section v-if="community" class="wm-feed-post px-4 py-4 lg:p-6" aria-labelledby="community-heading">
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div class="min-w-0">
                <h2 id="community-heading" class="text-[19px] lg:text-xl font-semibold text-ink">In the community</h2>
                <p class="wm-meta mt-1">
                  {{ community.followers_count }} {{ community.followers_count === 1 ? 'follower' : 'followers' }} ·
                  {{ community.posts_count }} {{ community.posts_count === 1 ? 'post' : 'posts' }}
                </p>
              </div>
              <button v-if="!isOwn" type="button" class="wm-btn !min-h-11" :class="community.following ? 'wm-btn-secondary' : 'wm-btn-primary'" :aria-pressed="community.following" @click="toggleFollow(community)">
                <i :class="['bi', community.following ? 'bi-check2' : 'bi-person-plus']" aria-hidden="true"></i>{{ community.following ? 'Following' : 'Follow' }}
              </button>
            </div>

            <ul v-if="communityPosts.length" class="mt-4 flex flex-col divide-y divide-line">
              <li v-for="p in communityPosts" :key="p.id">
                <router-link :to="`/community/post/${p.id}`" class="flex gap-3 py-3 first:pt-0 group">
                  <img v-if="p.media[0]?.thumb_url" :src="p.media[0].thumb_url" alt="" loading="lazy" class="h-16 w-16 shrink-0 rounded-xl object-cover bg-[#E2E8F0]" />
                  <span class="min-w-0 flex-1">
                    <span class="block text-[12.5px] font-medium text-primary">{{ categoryOf(p.category).label }}</span>
                    <span class="block text-[14.5px] text-ink line-clamp-2 group-hover:underline">{{ p.body || (p.media[0]?.type === 'video' ? 'Video' : 'Photos') }}</span>
                    <span class="block text-[12.5px] text-muted">{{ agoLabel(p.created_at) }}<template v-if="p.likes_count"> · {{ p.likes_count }} {{ p.likes_count === 1 ? 'like' : 'likes' }}</template><template v-if="p.comments_count"> · {{ p.comments_count }} {{ p.comments_count === 1 ? 'comment' : 'comments' }}</template></span>
                  </span>
                </router-link>
              </li>
            </ul>
            <p v-else-if="communityError" class="mt-2 text-sm text-muted">Their posts couldn’t load. <button type="button" class="wm-link" @click="loadCommunity(route.params.id)">Try again</button></p>
            <p v-else class="mt-2 text-sm text-muted">{{ isOwn ? 'You haven’t shared anything yet.' : 'Nothing shared yet.' }}</p>
            <p class="mt-3 text-[12.5px] text-muted">Posts are shared by the provider. The jobs and reviews above come from customers who hired them through WorkMate.</p>
            <router-link :to="`/community/people/${community.id}`" class="wm-btn wm-btn-secondary mt-3 !min-h-11">
              {{ community.posts_count > 3 ? `See all ${community.posts_count} posts` : 'Open their community page' }}
            </router-link>
          </section>

          <!-- Trust & safety -->
          <section class="wm-feed-post px-4 py-4 lg:p-6" aria-labelledby="trust-heading">
            <h2 id="trust-heading" class="text-[19px] lg:text-xl font-semibold text-ink">Trust &amp; safety</h2>
            <p class="text-sm text-muted mt-2">
              For any job: agree the price in WorkMate chat, check the work before you pay, and meet in a safe place.
            </p>
            <template v-if="!isOwn">
              <hr class="wm-divider my-4" />
              <button type="button" class="wm-btn wm-btn-danger-ghost -ml-3" @click="reportOpen = true">
                <i class="bi bi-flag" aria-hidden="true"></i> Report this provider
              </button>
            </template>
          </section>
        </div>
      </div>
    </template>

    <ReportSheet v-if="provider && !isOwn" :open="reportOpen" about="provider" :provider-id="provider.id" :name="name" @close="reportOpen = false" />
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { isOwnProvider } from '@/stores/auth.js';
import { useRoute } from 'vue-router';
import ProviderCover from '@/components/ProviderCover.vue';
import ProviderWorkSection from '@/components/work/ProviderWorkSection.vue';
import ProviderServicesSection from '@/components/services/ProviderServicesSection.vue';
import SuggestionCard from '@/components/engagement/SuggestionCard.vue';
import EmptyState from '@/components/EmptyState.vue';
import UserAvatar from '@/components/UserAvatar.vue';
import AvailabilityBadge from '@/components/AvailabilityBadge.vue';
import PresenceLabel from '@/components/PresenceLabel.vue';
import { WORK_STATUS } from '@/utils/booking.js';
import VerifiedBadge from '@/components/VerifiedBadge.vue';
import ReportSheet from '@/components/ReportSheet.vue';
import { providers, loadProviderReviews, agoLabel } from '@/stores/catalog.js';
import { api } from '@/api/client.js';
import { categoryOf, toggleFollow } from '@/stores/community.js';
import { countProfileView } from '@/utils/usage.js';
import {
  displayName, tradeLabel, formatPrice, categoryIcon, categoryLabel, providerTypeLabels,
} from '@/utils/ui.js';
import { reviewsFor, feedbackSummary, satisfactionLabels } from '@/utils/trust.js';

const route = useRoute();

const provider = computed(() => providers.find(p => p.id === Number(route.params.id)));
const workInfo = computed(() => WORK_STATUS[provider.value?.workStatus] || null);
const name = computed(() => (provider.value ? displayName(provider.value) : ''));
const reviews = computed(() => (provider.value ? reviewsFor(provider.value.id) : []));
const summary = computed(() => feedbackSummary(reviews.value));
const reportOpen = ref(false);
// Phones: the availability and safety explanations in the hire panel start folded
const hireOpen = ref(false);
const isOwn = computed(() => !!provider.value && isOwnProvider(provider.value.id));

// The shared catalog holds only recent reviews; fetch this provider's full list
watch(() => route.params.id, (id) => {
  if (id) loadProviderReviews(Number(id)).catch(() => { /* the recent reviews still show */ });
  // Counted anonymously for the dashboard; owners looking at their own profile aren't counted
  if (id && !isOwnProvider(Number(id))) countProfileView(Number(id));
}, { immediate: true });

/* Their community page: followers, and their three latest posts */
const community = ref(null);
const communityPosts = ref([]);
const communityError = ref(false);
async function loadCommunity(id) {
  communityError.value = false;
  if (!id) return;
  try {
    if (!community.value) community.value = (await api(`/community/providers/${id}/person`)).data;
    if (community.value.posts_count) communityPosts.value = (await api(`/community/posts?tab=latest&author=${community.value.id}`)).data.slice(0, 3);
  } catch {
    // The rest of the profile still shows
    communityError.value = !!community.value;
  }
}
watch(() => route.params.id, (id) => {
  community.value = null;
  communityPosts.value = [];
  loadCommunity(id);
}, { immediate: true });

const typeIcon = computed(() => ({
  individual: 'bi-person', team: 'bi-people', business: 'bi-shop',
}[provider.value?.type] || 'bi-person'));
</script>
