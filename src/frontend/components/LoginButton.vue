<script setup lang="ts">
import UserIcon from './UserIcon.vue';
import { computed, ref } from 'vue';

const isLoggedIn = ref(false);
const loginText = computed(() => (isLoggedIn.value ? 'Logout' : 'Login'));
const userName = 'user.name'; // TODO: use proper dynamic user name
</script>

<template>
  <button
    :data-tooltip="isLoggedIn ? userName : undefined"
    class="outline login-button"
    data-placement="bottom"
    role="button"
  >
    <UserIcon />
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
