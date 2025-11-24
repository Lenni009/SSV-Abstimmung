<script setup lang="ts">
import { useToast } from 'vue-toastification';
import { changeUserName } from '~/utils/api';
import { errorMessages, successMessages } from '~/variables/toastMessages';
import UserName from './UserName.vue';

defineProps<{
  dropdownPosition: 'ltr' | 'rtl';
}>();

const emit = defineEmits(['open-modal']);

const toast = useToast();
const { clear } = useUserSession();

const isLoading = ref(false);

const { data: userNameData } = await useFetch('/api/username');
const userName = computed(() => userNameData.value?.userName ?? '');
const isNameChanged = computed(() => userNameData.value?.isNameChanged ?? false);

watchEffect(() => {
  if (!userNameData.value) toast.error(errorMessages.nameLoadFailed);
});

const newName = refManualReset('');
const resetName = newName.reset;

async function changeName(newUserName: string) {
  const newUserNameData = await changeUserName(newUserName);

  closeModal(); // popup is not visible (blurred) if modal isn't closed
  if (!newUserNameData) return;
  toast.success(successMessages.nameUpdateSuccess);
  userNameData.value = newUserNameData;
}

async function sendNewName() {
  isLoading.value = true;
  await changeName(newName.value);
  isLoading.value = false;
}

const nameChangeModal = useTemplateRef('name-change-modal');
const openModal = () => {
  nameChangeModal.value?.showModal();
  emit('open-modal');
};
const closeModal = () => {
  nameChangeModal.value?.close();
  resetName();
};

async function logout() {
  await clear();
  await navigateTo('/');
}
</script>

<template>
  <ul :dir="dropdownPosition">
    <li
      class="username"
      dir="ltr"
    >
      <UserName
        :is-name-changed
        :user-name
      />
    </li>
    <li dir="ltr">
      <button
        class="dropdown-button"
        @click="openModal"
      >
        Name ändern
      </button>
    </li>
    <li dir="ltr">
      <button
        class="dropdown-button"
        @click="logout()"
      >
        Logout
      </button>
    </li>
  </ul>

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
.dropdown-button {
  all: unset;
  cursor: pointer;
  width: 100%;
  padding: calc(var(--pico-form-element-spacing-vertical) * 0.5) var(--pico-form-element-spacing-horizontal);
  margin: calc(var(--pico-form-element-spacing-vertical) * -0.5) calc(var(--pico-form-element-spacing-horizontal) * -1);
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
