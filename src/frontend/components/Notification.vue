<script setup lang="ts">
import { onMounted, reactive, ref, watch } from 'vue';
import { getNotification } from '../helpers/api';

const notificationModal = ref<HTMLDialogElement | null>(null);

const notificationObject = reactive({
  voteId: 0,
  hasStarted: true,
  isClosed: true,
  hasVoted: true,
});

onMounted(async () => {
  const notification = await getNotification();
  if (!notification) return;
  Object.assign(notificationObject, notification);
  // const { id, hasStarted, isClosed, hasVoted } = notification;
  // const firstItem = notification.id;
  // affectedId.value = firstItem;
});

const openModal = () => notificationModal.value?.showModal();
// const closeModal = () => notificationModal.value?.close();

watch(notificationObject, openModal);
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

        <p>{{ !notificationObject.hasStarted ? '' : `Nicht gestartet: ${notificationObject.voteId}` }}</p>
        <p>{{ !notificationObject.isClosed ? '' : `Nicht geschlossen: ${notificationObject.voteId}` }}</p>
        <p>{{ !notificationObject.hasVoted ? '' : `Nicht abgestimmt: ${notificationObject.voteId}` }}</p>
      </div>

      <form
        class="confirm-options"
        id="close-notification-form"
        method="dialog"
      >
        <RouterLink
          :to="`/create/${notificationObject.voteId}`"
          role="button"
          >Zur Abstimmung</RouterLink
        >
        <button class="secondary">Ignorieren</button>
      </form>
    </article>
  </dialog>
</template>
