<script setup lang="ts">
import { computed, onMounted, reactive, ref, useTemplateRef, watch } from 'vue';
import { getNotification, ignoreVote } from '../../utils/api';
import { useToast } from 'vue-toastification';

const toast = useToast();
const { loggedIn: isLoggedIn } = useUserSession();

const notificationModal = useTemplateRef('notification-modal');
const openModal = () => notificationModal.value?.showModal();

const [DefineTemplate, ReuseTemplate] = createReusableTemplate();
const ignoreVoteCheckbox = ref(false);

// I do not like this code, but I'm too lazy to make it better
// the main pain point is that the response from getNotification() is potentially undefined and that its values are potentially null
const notificationObject = reactive({
  voteId: 0,
  hasStarted: true,
  isEntitled: false,
  hasVoted: true,
  isClosed: true,
  isPublished: true,
});

const notification = await getNotification();

watchEffect(() => {
  if (!isLoggedIn.value) return;
  if (!notification.value?.at(0)) return;
  Object.assign(notificationObject, notification.value.at(0));
});

watch(notificationObject, (newVal) => {
  if (!newVal) return;
  toast.info(ReuseTemplate, {
    timeout: 10000, // 10 seconds before popup disappears
    closeOnClick: false, // against accidental close
    draggable: false,
    closeButton: false,
  });
});

// dismiss all toasts when navigating away from component (modal cannot be shown when component is not mounted)
onUnmounted(() => toast.clear());

const routes = {
  notStarted: 'create',
  notVoted: 'vote',
  notClosed: 'watch',
  notPublished: 'results',
} as const;

const targetRoute = computed(() => {
  if (!notificationObject.hasStarted) return routes.notStarted;
  if (!notificationObject.hasVoted && notificationObject.isEntitled) return routes.notVoted;
  if (!notificationObject.isClosed) return routes.notClosed;
  return routes.notPublished;
});

function handleClose() {
  if (ignoreVoteCheckbox.value) ignoreVote(notificationObject.voteId);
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
              :to="`/${targetRoute}/${notificationObject.voteId}`"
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
