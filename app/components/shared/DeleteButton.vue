<script setup lang="ts">
import { markVoteAsDeleted } from '~/utils/api';
import DropdownButton from './DropdownButton.vue';
import Dropdown from './Dropdown.vue';
import DropdownItem from './DropdownItem.vue';

const { voteId } = useVoteId();

const isLoading = ref(false);
const isOpen = ref(false);
const toggleOpen = useToggle(isOpen);

const deleteLinkModal = useTemplateRef('vote-delete-modal');

const openModal = () => {
  deleteLinkModal.value?.showModal();
  toggleOpen();
};
const closeModal = () => deleteLinkModal.value?.close();

async function deleteVote() {
  isLoading.value = true;
  const isDeleted = await markVoteAsDeleted(voteId.value);

  if (!isDeleted) {
    isLoading.value = false;
    closeModal();
    return;
  }
  await navigateTo('/');
}
</script>

<template>
  <Dropdown v-model="isOpen">
    <template #summary>
      <summary
        title="Mehr Optionen"
        aria-label="Mehr Optionen"
      >
        <Icon name="vaadin:ellipsis-dots-v" />
      </summary>
    </template>

    <template #content>
      <DropdownItem>
        <DropdownButton @click="openModal">
          <Icon
            class="trash-icon"
            name="material-symbols:delete"
          />
          <span>Abstimmung Löschen</span>
        </DropdownButton>
      </DropdownItem>
    </template>
  </Dropdown>

  <dialog
    ref="vote-delete-modal"
    @click.self="closeModal"
  >
    <article>
      <header>
        <form method="dialog">
          <button
            aria-label="Schließen"
            class="close"
          ></button>
        </form>
        <p class="text-bold">Abstimmung löschen</p>
      </header>

      <div>
        <p>Willst du die Abstimmung wirklich löschen?</p>
        <p>Gelöschte Abstimmungen können nur durch die Serveradmins des FSR IM wiederhergestellt werden.</p>
      </div>

      <footer>
        <form method="dialog">
          <button
            :aria-busy="isLoading"
            :disabled="isLoading"
            @click="deleteVote"
          >
            Löschen
          </button>
          <button class="secondary">Abbrechen</button>
        </form>
      </footer>
    </article>
  </dialog>
</template>

<style scoped>
summary {
  display: flex;
  align-items: center;
  aspect-ratio: 1;

  &::after {
    display: none !important;
  }
}

.trash-icon {
  color: red;
  vertical-align: sub;
  margin-inline-end: 0.25rem;
}
</style>
