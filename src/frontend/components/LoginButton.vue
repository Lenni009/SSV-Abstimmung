<script setup lang="ts">
import { computed, ref } from 'vue';
import { Icon } from '@iconify/vue';
import type { LoginRequest } from '@/shared/types/contracts';
import { buildApiPath } from '../helpers/api';

const userName = ref(''); // TODO: use proper dynamic user name
const isLoggedIn = ref(false);
const loginText = computed(() => (isLoggedIn.value ? 'Logout' : 'Login'));

const isDevEnv = import.meta.env.DEV;

async function login() {
  if (!isDevEnv || (!isLoggedIn.value && !userName.value)) return;
  isLoggedIn.value = !isLoggedIn.value;
  if (!isLoggedIn.value) return;
  const loginRequestBody: LoginRequest = {
    userName: userName.value,
  };

  const loginAnswer = await fetch(buildApiPath('/login'), {
    method: 'POST',
    body: JSON.stringify(loginRequestBody),
  });
  const { token }: { token: string } = await loginAnswer.json();
  document.cookie = `token=${token}`;
}
</script>

<template>
  <div class="login-wrapper">
    <button
      :data-tooltip="isLoggedIn ? userName : undefined"
      class="outline login-button"
      data-placement="bottom"
      @click="login"
    >
      <Icon icon="codicon:account" />
      <span>{{ loginText }}</span>
    </button>
    <input
      v-if="isDevEnv"
      placeholder="Fake Username"
      type="text"
      v-model="userName"
    />
  </div>
</template>

<style scoped>
.login-wrapper {
  display: flex;
  gap: 0.5rem;

  .login-button {
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }
}
</style>
