<script setup lang="ts">
import { computed, onMounted, reactive, ref, useTemplateRef, watch } from 'vue';
import { getNotification, ignoreVote } from '../../utils/api';

const { loggedIn: isLoggedIn } = useUserSession();

const notificationModal = useTemplateRef('notification-modal');
const openModal = () => notificationModal.value?.showModal();

const ignoreVoteCheckbox = ref(false);

// I do not like this code, but I'm too lazy to make it better
const notificationObject = reactive({
  voteId: 0,
  hasStarted: true,
  isEntitled: false,
  hasVoted: true,
});

onMounted(async () => {
  if (!isLoggedIn.value) return;
  const notification = await getNotification();
  if (!notification?.at(0)) return;
  Object.assign(notificationObject, notification.at(0));
});

watch(notificationObject, openModal);

const routes = {
  notStarted: 'create',
  notVoted: 'vote',
  notClosed: 'watch',
} as const;

const targetRoute = computed(() => {
  if (!notificationObject.hasStarted) return routes.notStarted;
  if (!notificationObject.hasVoted && notificationObject.isEntitled) return routes.notVoted;
  return routes.notClosed;
});

function handleClose() {
  if (ignoreVoteCheckbox.value) ignoreVote(notificationObject.voteId);
}
</script>

<template>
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
            <RouterLink
              :to="`/${targetRoute}/${notificationObject.voteId}`"
              role="button"
              autofocus
              >Zur Abstimmung</RouterLink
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
