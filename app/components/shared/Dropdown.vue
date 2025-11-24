<script setup lang="ts">
const isOpen = defineModel<boolean>();

const dropdown = useTemplateRef('dropdown');
const { right, left } = useElementBounding(dropdown);
const { width } = useWindowSize();

watchEffect(() => {
  if (dropdown.value) dropdown.value.open = isOpen.value ?? false;
});

function toggleOpen() {
  isOpen.value = dropdown.value?.open;
}

const dropdownPosition = computed(() => (left.value < width.value - right.value ? 'ltr' : 'rtl'));
</script>

<template>
  <details
    class="dropdown"
    ref="dropdown"
    @toggle="toggleOpen"
  >
    <slot name="summary"></slot>

    <ul :dir="dropdownPosition">
      <slot name="content"></slot>
    </ul>
  </details>
</template>

<style scoped>
details {
  margin: 0;

  &::details-content {
    display: block;
    position: relative;
  }
}
</style>
