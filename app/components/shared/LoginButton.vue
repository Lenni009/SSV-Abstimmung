<script setup lang="ts">
import { changeUserName } from '@/utils/api';
import { useToast } from 'vue-toastification';
import { successMessages, errorMessages } from '@/variables/toastMessages';
import UserName from './UserName.vue';

const toast = useToast();
const { loggedIn: isLoggedIn, clear } = useUserSession();

const isLoading = ref(false);

const { data: userNameData, refresh: refreshUserName, status } = await useFetch('/api/username', { immediate: false });
const userName = computed(() => userNameData.value?.userName ?? '');
const isNameChanged = computed(() => userNameData.value?.isNameChanged ?? false);

watchEffect(() => {
  if (isLoggedIn.value) refreshUserName();
});

watchEffect(() => {
  if (!userNameData.value && status.value === 'error') toast.error(errorMessages.nameLoadFailed);
});

const newName = refManualReset('');
const resetName = newName.reset;

const changeName = async (name: string) => {
  const newUserNameData = await changeUserName(name);

  toast.success(successMessages.nameUpdateSuccess);
  closeModal();
  userNameData.value = newUserNameData;
};

const sendNewName = async () => {
  isLoading.value = true;
  await changeName(newName.value);
  isLoading.value = false;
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

const loginText = computed(() => (isLoggedIn.value ? 'Logout' : 'Login'));

const dropdownPosition = computed(() => (left.value < width.value - right.value ? 'ltr' : 'rtl'));
</script>

<template>
  <!-- this must be an a tag and not a NuxtLink. NuxtLink throws 404 -->
  <a
    v-if="!isLoggedIn"
    class="outline login-button"
    href="/auth/keycloak"
    role="button"
  >
    <Icon name="qlementine-icons:user-16" />
    <span>{{ loginText }}</span>
  </a>

  <details
    v-else
    class="dropdown"
    ref="profile-dropdown"
  >
    <summary
      class="outline login-button"
      role="button"
    >
      <Icon name="qlementine-icons:user-16" />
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
          @click="clear()"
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
            method="dialog"
            id="closeNameChange"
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
              class="name-change-input"
              form="submitNameChange"
              type="text"
              autofocus
            />
          </label>
          <p class="reset-hint">Zum Zurücksetzen das Feld leer lassen</p>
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

  &::details-content {
    display: block;
    position: relative;
  }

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

.name-change-input {
  margin-block-end: 0;
}

.reset-hint {
  font-size: smaller;
}

.buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}
</style>
