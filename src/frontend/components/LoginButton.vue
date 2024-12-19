<script setup lang="ts">
import { computed, ref } from 'vue';
import { Icon } from '@iconify/vue';

const isLoggedIn = ref(false);
const loginText = computed(() => (isLoggedIn.value ? 'Logout' : 'Login'));
const userName = 'user.name'; // TODO: use proper dynamic user name
</script>

<template>
  <button
    :data-tooltip="isLoggedIn ? userName : undefined"
    class="outline login-button"
    data-placement="bottom"
  >
    <Icon icon="codicon:account" />
    <span>{{ loginText }}</span>
  </button>
</template>

<style scoped>
.login-button {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}
</style>
