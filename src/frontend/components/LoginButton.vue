<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { Icon } from '@iconify/vue';
import type { LoginRequest } from '@/shared/types/contracts';
import { buildApiPath } from '../helpers/api';
import { useAuthState } from '../composables/useAuthState';

const userName = ref(''); // TODO: use proper dynamic user name
const { isLoggedIn } = useAuthState();
const loginText = computed(() => (isLoggedIn.value ? 'Logout' : 'Login'));

const isDevEnv = import.meta.env.DEV;

async function changeLoginStatus() {
  if (!isDevEnv) return;
  isLoggedIn.value = !isLoggedIn.value;
  if (isLoggedIn.value) {
    const loginRequestBody: LoginRequest = {
      userName: userName.value,
    };

    await fetch(buildApiPath('/login'), {
      method: 'POST',
      body: JSON.stringify(loginRequestBody),
      credentials: 'include',
    });
  } else {
    await fetch(buildApiPath('/logout'), {
      method: 'POST',
      credentials: 'include',
    });
  }
}

onMounted(async () => {
  const authResponse = await fetch(buildApiPath('/auth'), {
    credentials: 'include',
  });
  const { isAuthenticated } = await authResponse.json();
  isLoggedIn.value = isAuthenticated;
});
</script>

<template>
  <div class="login-wrapper">
    <button
      :data-tooltip="isLoggedIn ? userName : undefined"
      class="outline login-button"
      data-placement="bottom"
      @click="changeLoginStatus"
    >
      <Icon icon="codicon:account" />
      <span>{{ loginText }}</span>
    </button>
    <input
      v-if="isDevEnv"
      placeholder="Fake Username"
      type="text"
      v-model.trim="userName"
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
