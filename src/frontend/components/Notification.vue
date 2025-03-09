<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { getNotification } from '../helpers/api';

const notificationModal = ref<HTMLDialogElement | null>(null);

// I do not like this code, but I'm too lazy to make it better
const notificationObject = reactive({
  voteId: 0,
  hasStarted: true,
  isClosed: true,
  hasVoted: true,
});

onMounted(async () => {
  const notification = await getNotification();
  if (!notification?.at(0)) return;
  Object.assign(notificationObject, notification.at(0));
});

const openModal = () => notificationModal.value?.showModal();

watch(notificationObject, openModal);

const routes = {
  notStarted: 'create',
  notVoted: 'vote',
  notClosed: 'watch',
} as const;

const targetRoute = computed(() => {
  if (!notificationObject.hasStarted) return routes.notStarted;
  if (!notificationObject.hasVoted) return routes.notVoted;
  return routes.notClosed;
});
</script>

<template>
  <dialog ref="notificationModal">
    <article>
      <header>
        <button
          aria-label="Close"
          class="close"
          form="close-notification-form"
        ></button>
        <p class="text-bold">Aktion ausstehend</p>
      </header>

      <div>
        <p>ID: {{ notificationObject.voteId }}</p>
        <p>hasStarted: {{ notificationObject.hasStarted }}</p>
        <p>isClosed: {{ notificationObject.isClosed }}</p>
        <p>hasVoted: {{ notificationObject.hasVoted }}</p>

        <p>{{ notificationObject.hasStarted ? '' : `Nicht gestartet: ${notificationObject.voteId}` }}</p>
        <p>{{ notificationObject.isClosed ? '' : `Nicht geschlossen: ${notificationObject.voteId}` }}</p>
        <p>{{ notificationObject.hasVoted ? '' : `Nicht abgestimmt: ${notificationObject.voteId}` }}</p>
      </div>

      <form
        class="confirm-options"
        id="close-notification-form"
        method="dialog"
      >
        <RouterLink
          :to="`/${targetRoute}/${notificationObject.voteId}`"
          role="button"
          >Zur Abstimmung</RouterLink
        >
        <button class="secondary">Ignorieren</button>
      </form>
    </article>
  </dialog>
</template>

<style scoped>
.dialog-options {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}
</style>
