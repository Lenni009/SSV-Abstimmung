<script setup lang="ts">
import { computed, ref, useTemplateRef, watchEffect } from 'vue';
import { Icon } from '@iconify/vue';
import { changeUserName, client } from '../../helpers/api';
import { useAuthState } from '../../composables/useAuthState';
import { useToast } from 'vue-toastification';
import { useJwt } from '../../composables/useJwt';
import { decodeJwt } from 'jose';
import { expiryTimeRange } from '../../variables/jwt';
import { useTimestamp, watchThrottled, useStorage, useElementBounding, useWindowSize } from '@vueuse/core';
import { errorMessages, successMessages } from '../../variables/toastMessages';
import { useRoute } from 'vue-router';
import UserName from './UserName.vue';

const toast = useToast();
const { isLoggedIn } = useAuthState();
const { accessToken, refreshToken } = useJwt();
const storedRoute = useStorage('loginRoute', '');
const route = useRoute();

const isLoading = ref(false);
const isResetLoading = ref(false);

const userName = ref('');
const newName = ref('');
const isNameChanged = ref(false);

const resetName = () => (newName.value = '');
const changeName = async (name: string) => {
  const nameChangeResponse = await changeUserName(name);
  if (!nameChangeResponse) return;
  toast.success(successMessages.nameUpdateSuccess);
  close();
  userName.value = nameChangeResponse.newName;
  isNameChanged.value = nameChangeResponse.isNameChanged;
};

const sendNewName = async () => {
  isLoading.value = true;
  await changeName(newName.value);
  isLoading.value = false;
};

const sendResetName = async () => {
  isResetLoading.value = true;
  await changeName('');
  isResetLoading.value = false;
};

const profileDropdown = useTemplateRef('profile-dropdown');
const { right, left } = useElementBounding(profileDropdown);
const { width } = useWindowSize();

const nameChangeModal = useTemplateRef('name-change-modal');
const open = () => {
  nameChangeModal.value?.showModal();
  if (profileDropdown.value) profileDropdown.value.open = false;
};
const close = () => {
  nameChangeModal.value?.close();
  resetName();
};

watchEffect(async () => {
  if (!accessToken.value) return;

  const { data } = await client.username.get();

  userName.value = data?.userName ?? '';
  isNameChanged.value = data?.isNameChanged ?? false;
});

const loginText = computed(() => (isLoggedIn.value ? 'Logout' : 'Login'));

async function changeLoginStatus() {
  isLoading.value = true;
  if (!isLoggedIn.value) {
    const { data: url, error } = await client.login.get();
    if (!url) {
      toast.error(errorMessages.loginFailed);
      console.error(error);
      isLoading.value = false;
      return;
    }
    storedRoute.value = route.path;

    window.open(url, '_self');
  } else {
    const { error } = await client.logout.post({ token: refreshToken.value });
    isLoading.value = false;
    if (error) {
      toast.error(errorMessages.logoutFailed);
      console.error(error);
      return;
    }
    accessToken.value = null;
    refreshToken.value = null;
  }
}

const { timestamp, pause, resume } = useTimestamp({ controls: true });
// checks every 5 seconds whether the token should be renewed
const checkInterval = expiryTimeRange / 2;
watchThrottled(
  [timestamp, isLoggedIn],
  async ([currentTimestamp, hasValidRefreshToken]) => {
    if (!hasValidRefreshToken) {
      pause();
      return;
    }
    resume();
    const payload = decodeJwt(accessToken.value);
    const tokenExpiry = payload.exp ?? 0;
    // if expiry is more than expiryTimeRange seconds away, don't do anything
    if (tokenExpiry * 1000 > currentTimestamp + expiryTimeRange) return;
    // else refresh token
    const { data } = await client.refresh.post({
      token: refreshToken.value,
    });
    accessToken.value = data?.accessToken;
    refreshToken.value = data?.refreshToken;
  },
  { throttle: checkInterval, immediate: true }
);

const dropdownPosition = computed(() => (left.value < width.value - right.value ? 'ltr' : 'rtl'));
</script>

<template>
  <button
    v-if="!isLoggedIn"
    :aria-busy="isLoading"
    class="outline login-button"
    @click="changeLoginStatus"
  >
    <Icon icon="codicon:account" />
    <span>{{ loginText }}</span>
  </button>

  <details
    v-else
    class="dropdown"
    ref="profile-dropdown"
  >
    <summary
      class="outline login-button"
      role="button"
    >
      <Icon icon="codicon:account" />
      <span> Profil </span>
    </summary>

    <ul :dir="dropdownPosition">
      <li class="username">
        <UserName
          :is-name-changed="isNameChanged"
          :user-name
        />
      </li>
      <li>
        <button
          class="dropdown-button"
          @click="open"
        >
          Name ändern
        </button>
      </li>
      <li>
        <button
          class="dropdown-button"
          @click="changeLoginStatus"
        >
          Logout
        </button>
      </li>
    </ul>
  </details>

  <Teleport to="body">
    <dialog
      ref="name-change-modal"
      @click.self="close"
    >
      <article>
        <header>
          <form
            id="closeNameChange"
            method="dialog"
            @submit="resetName"
          >
            <button
              aria-label="Schließen"
              class="close"
            ></button>
          </form>
          <p class="text-bold">Name ändern</p>
        </header>

        <form
          method="dialog"
          id="submitNameChange"
          @submit.prevent="sendNewName"
        >
          <label>
            <span>Neuer Name:</span>
            <input
              v-model="newName"
              form="submitNameChange"
              type="text"
              autofocus
            />
          </label>
        </form>

        <div class="buttons">
          <button
            :aria-busy="isLoading"
            form="submitNameChange"
          >
            Bestätigen
          </button>
          <button
            class="secondary"
            form="closeNameChange"
          >
            Abbrechen
          </button>
          <button
            :aria-busy="isResetLoading"
            class="secondary"
            @click="sendResetName"
          >
            Zurücksetzen
          </button>
        </div>
      </article>
    </dialog>
  </Teleport>
</template>

<style scoped>
.login-button {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.dropdown {
  margin: 0;

  .dropdown-button {
    all: unset;
    cursor: pointer;
    width: 100%;
    padding: calc(var(--pico-form-element-spacing-vertical) * 0.5) var(--pico-form-element-spacing-horizontal);
    margin: calc(var(--pico-form-element-spacing-vertical) * -0.5)
      calc(var(--pico-form-element-spacing-horizontal) * -1);
    transition: background-color var(--pico-transition);

    &:hover,
    &:active,
    &:focus,
    &:focus-visible {
      background-color: var(--pico-dropdown-hover-background-color);
    }
  }

  .username {
    border-block-end: 1px solid var(--pico-secondary-border);
  }
}

.buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}
</style>
