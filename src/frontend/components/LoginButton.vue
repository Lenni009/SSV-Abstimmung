<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { Icon } from '@iconify/vue';
import type { LoginRequest } from '@/shared/types/auth';
import { buildApiPath } from '../helpers/api';
import { useAuthState } from '../composables/useAuthState';
import { useToast } from 'vue-toastification';
import { z } from 'zod';
import { errorMessages } from '../variables/toastMessages';

const userName = ref(''); // TODO: use proper dynamic user name
const { isLoggedIn } = useAuthState();
const loginText = computed(() => (isLoggedIn.value ? 'Logout' : 'Login'));

const isDevEnv = import.meta.env.DEV;

const toast = useToast();

async function changeLoginStatus() {
  if (!isDevEnv) return;
  if (!isLoggedIn.value) {
    const loginRequestBody: LoginRequest = {
      userName: userName.value,
    };

    const loginResponse = await fetch(buildApiPath('/login'), {
      method: 'POST',
      body: JSON.stringify(loginRequestBody),
      credentials: 'include',
    });
    if (loginResponse.statusText === 'OK') {
      isLoggedIn.value = !isLoggedIn.value;
    } else {
      toast.error(errorMessages.loginFailed);
    }
  } else {
    const logoutResponse = await fetch(buildApiPath('/logout'), {
      method: 'POST',
      credentials: 'include',
    });
    if (logoutResponse.statusText === 'OK') {
      isLoggedIn.value = !isLoggedIn.value;
      userName.value = '';
    } else {
      toast.error(errorMessages.logoutFailed);
    }
  }
}

onMounted(async () => {
  const authResponse = await fetch(buildApiPath('/auth'), {
    credentials: 'include',
  });

  isLoggedIn.value = authResponse.statusText === 'OK';

  switch (authResponse.statusText) {
    case 'Unauthorized':
      userName.value = '';
      break;

    case 'OK': {
      const authJson: unknown = await authResponse.json();
      const authJsonStructure = z.object({ userId: z.string() });
      const { success, data } = authJsonStructure.safeParse(authJson);
      if (!success) {
        toast.error(errorMessages.typeError);
        break;
      }
      const { userId } = data;
      userName.value = userId;
      break;
    }

    default:
      toast.error(errorMessages.authFailed);
  }
});
</script>

<template>
  <form
    class="login-wrapper"
    @submit.prevent="changeLoginStatus"
  >
    <button
      :data-tooltip="isLoggedIn ? userName : undefined"
      class="outline login-button"
      data-placement="bottom"
    >
      <Icon icon="codicon:account" />
      <span>{{ loginText }}</span>
    </button>
    <input
      v-if="isDevEnv"
      v-model.trim="userName"
      placeholder="Fake Username"
      type="text"
    />
  </form>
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
