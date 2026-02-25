<script setup lang="ts">
import { getNotification, ignoreVote } from '../../utils/api';
import type { TableObj } from '@/types/metaTable';
import VoteMetaTable from '../shared/VoteMetaTable.vue';
import { useToast } from 'vue-toastification';

const toast = useToast();

const notificationResponse = await getNotification();
const notification = computed(() => notificationResponse?.value?.at(0));

const voteMetaTableData = computed<TableObj[]>(() => [
  {
    heading: 'Titel',
    value: notification.value?.title ?? '',
  },
  {
    heading: 'Gremium',
    value: notification.value?.board ?? '',
  },
]);

const ignoreVoteCheckbox = ref(false);

const notificationModal = useTemplateRef('notification-modal');
const openModal = () => notificationModal.value?.showModal();

const [DefineTemplate, ReuseTemplate] = createReusableTemplate();

const toastId = 'notification';

onMounted(() => {
  if (!notification.value) return;
  toast.info(ReuseTemplate, {
    timeout: 10_000, // 10 seconds before popup disappears
    closeOnClick: false, // against accidental close
    draggable: false,
    closeButton: false,
    id: toastId,
  });
});

// dismiss notification toast when navigating away from component (modal cannot be shown when component is not mounted)
onUnmounted(() => toast.dismiss(toastId));

const routes = {
  notStarted: 'create',
  notVoted: 'vote',
  notClosed: 'watch',
} as const;

const targetRoute = computed(() => {
  if (!notification.value?.hasStarted) return routes.notStarted;
  if (!notification.value?.hasVoted && notification.value?.isEntitled) return routes.notVoted;
  return routes.notClosed;
});

function handleClose() {
  if (notification.value?.voteId && ignoreVoteCheckbox.value) ignoreVote(notification.value.voteId);
}
</script>

<template>
  <DefineTemplate>
    <div class="popup">
      <span>Du hast noch eine offene Abstimmung!</span>
      <button
        class="outline contrast popup-button"
        data-theme="dark"
        @click="openModal"
      >
        Anzeigen
      </button>
    </div>
  </DefineTemplate>

  <dialog ref="notification-modal">
    <article>
      <header>
        <button
          aria-label="Schließen"
          class="close"
          form="close-notification-form"
        ></button>
        <p class="text-bold">Aktion ausstehend</p>
      </header>

      <div>
        <p>Du hast noch eine offene Abstimmung!</p>
        <VoteMetaTable :tableData="voteMetaTableData" />
      </div>

      <footer>
        <form
          class="dialog-options"
          id="close-notification-form"
          method="dialog"
        >
          <label class="checkbox">
            <input
              v-model="ignoreVoteCheckbox"
              type="checkbox"
            />
            <span>Nicht nochmal zeigen</span>
          </label>
          <div class="buttons">
            <NuxtLink
              :to="`/${targetRoute}/${notification?.voteId}`"
              role="button"
              autofocus
              >Zur Abstimmung</NuxtLink
            >
            <button
              class="secondary"
              @click="handleClose"
            >
              Schließen
            </button>
          </div>
        </form>
      </footer>
    </article>
  </dialog>
</template>

<style scoped>
.popup {
  display: flex;
  gap: 1rem;
  align-items: center;

  @media (width < 325px) {
    & {
      flex-wrap: wrap;
    }
  }

  .popup-button {
    padding: 0.5rem;
  }
}

.dialog-options {
  display: flex;
  flex-direction: column;

  .checkbox {
    font-size: smaller;
  }

  .buttons {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;

    button {
      margin: 0;
    }
  }
}
</style>
