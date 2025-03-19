<script setup lang="ts">
import { Icon } from '@iconify/vue';
import { ref } from 'vue';

defineProps<{
  title: string;
}>();

const explanationDialog = ref<HTMLDialogElement | null>(null);

const open = () => explanationDialog.value?.showModal();
const close = () => explanationDialog.value?.close();
</script>

<template>
  <button
    class="explanation-button"
    @click="open"
  >
    <span data-tooltip="Erklärung">
      <Icon icon="zondicons:question" />
    </span>
  </button>

  <dialog
    ref="explanationDialog"
    @click.self="close"
  >
    <article>
      <header>
        <form
          method="dialog"
          id="explanationClose"
        >
          <button
            aria-label="Schließen"
            class="close"
          ></button>
        </form>
        <p class="text-bold">
          {{ title }}
        </p>
      </header>
      <div>
        <slot></slot>
      </div>
      <footer class="explanation-footer">
        <button form="explanationClose">Schließen</button>
      </footer>
    </article>
  </dialog>
</template>

<style scoped>
.explanation-button {
  all: unset;
  cursor: pointer;

  [data-tooltip] {
    border: none;
    cursor: unset;
    display: flex;
    padding-block-start: 3px;
  }
}

.explanation-footer {
  text-align: unset;
}
</style>
