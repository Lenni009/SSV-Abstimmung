<script setup lang="ts">
import { computed, ref, useTemplateRef, watchEffect } from 'vue';
import { Icon } from '@iconify/vue';
import { changeUserName } from '../../utils/api';
import { useLoginState } from '../../composables/useLoginState';
import { useToast } from 'vue-toastification';
import { useElementBounding, useWindowSize } from '@vueuse/core';
import { successMessages } from '../../variables/toastMessages';
import UserName from './UserName.vue';

const toast = useToast();
const { signIn, signOut } = useAuth();
const { isLoggedIn } = useLoginState();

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
  closeModal();
  userName.value = nameChangeResponse.userName;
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
const openModal = () => {
  nameChangeModal.value?.showModal();
  if (profileDropdown.value) profileDropdown.value.open = false;
};
const closeModal = () => {
  nameChangeModal.value?.close();
  resetName();
};

// get a person's preferred username
watchEffect(async () => {
  if (!isLoggedIn.value) return;

  try {
    const data = await $fetch('/api/username');

    userName.value = data?.userName ?? '';
    isNameChanged.value = data?.isNameChanged ?? false;
  } catch {
    toast.error('error'); // TODO: better error (or no error at all)
  }
});

const loginText = computed(() => (isLoggedIn.value ? 'Logout' : 'Login'));

const dropdownPosition = computed(() => (left.value < width.value - right.value ? 'ltr' : 'rtl'));
</script>

<template>
  <button
    v-if="!isLoggedIn"
    :aria-busy="isLoading"
    class="outline login-button"
    @click="signIn('keycloak')"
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
          :is-name-changed
          :user-name
        />
      </li>
      <li>
        <button
          class="dropdown-button"
          @click="openModal"
        >
          Name ändern
        </button>
      </li>
      <li>
        <button
          class="dropdown-button"
          @click="signOut()"
        >
          Logout
        </button>
      </li>
    </ul>
  </details>

  <Teleport to="body">
    <dialog
      ref="name-change-modal"
      @click.self="closeModal"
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
