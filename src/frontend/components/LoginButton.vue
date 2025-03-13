<script setup lang="ts">
import { computed } from 'vue';
import { Icon } from '@iconify/vue';
import { client } from '../helpers/api';
import { useAuthState } from '../composables/useAuthState';
import { useToast } from 'vue-toastification';
import { useJwt } from '../composables/useJwt';
import { decodeJwt } from 'jose';
import { expiryTimeRange } from '../variables/jwt';
import { useTimestamp, watchThrottled } from '@vueuse/core';

const { accessToken, refreshToken } = useJwt();

const userName = computed(() => {
  if (!accessToken.value) return '';
  const { name } = decodeJwt(accessToken.value);
  return typeof name === 'string' ? name : '';
});

const { isLoggedIn } = useAuthState();
const loginText = computed(() => (isLoggedIn.value ? 'Logout' : 'Login'));

const toast = useToast();

async function changeLoginStatus() {
  if (!isLoggedIn.value) {
    const { data: url, error } = await client.login.get();
    if (!url) {
      toast.error('Login Failed');
      console.error(error);
      return;
    }

    window.open(url, '_self');
  } else {
    const { error } = await client.logout.post({ token: refreshToken.value });
    if (error) return;
    accessToken.value = null;
    refreshToken.value = null;
  }
}

const { timestamp, pause, resume } = useTimestamp({ controls: true });
// checks every 5 seconds whether the token should be renewed
watchThrottled(
  [timestamp, accessToken],
  async ([currentTimestamp, token]) => {
    if (!token) {
      pause();
      return;
    }
    resume();
    const payload = decodeJwt(token);
    const tokenExpiry = payload.exp ?? 0;
    // if expiry is more than expiryTimeRange seconds away, don't do anything
    if (tokenExpiry * 1000 > currentTimestamp + expiryTimeRange) return;
    // else refresh token
    const { data } = await client.refresh.post({
      token: refreshToken.value,
    });
    accessToken.value = data?.accessToken;
    refreshToken.value = data?.refreshToken;
  },
  { throttle: 5000 }
);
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
    <!-- TODO: when HTWK login is ready, make this dev only -->
    <!-- <input
      v-model.trim="userName"
      autocomplete="off"
      placeholder="Fake Username"
      type="text"
    /> -->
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
