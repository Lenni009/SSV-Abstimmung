<script setup lang="ts">
import { computed, ref } from 'vue';
import { Icon } from '@iconify/vue';
import { client } from '../helpers/api';
import { useAuthState } from '../composables/useAuthState';
import { useToast } from 'vue-toastification';
import { useJwt } from '../composables/useJwt';
import { decodeJwt } from 'jose';
import { expiryTimeRange } from '../variables/jwt';
import { useTimestamp, watchThrottled } from '@vueuse/core';
import { errorMessages } from '../variables/toastMessages';

const toast = useToast();
const { isLoggedIn } = useAuthState();
const { accessToken, refreshToken } = useJwt();

const isLoading = ref(false);

const userName = computed(() => {
  if (!accessToken.value) return '';
  const { name } = decodeJwt(accessToken.value);
  return typeof name === 'string' ? name : '';
});

const loginText = computed(() => (isLoggedIn.value ? 'Logout' : 'Login'));

async function changeLoginStatus() {
  isLoading.value = true;
  if (!isLoggedIn.value) {
    const { data: url, error } = await client.login.get();
    if (!url) {
      toast.error(errorMessages.loginFailed);
      console.error(error);
      isLoading.value = false;
      return;
    }

    window.open(url, '_self');
  } else {
    const { error } = await client.logout.post({ token: refreshToken.value });
    isLoading.value = false;
    if (error) {
      toast.error(errorMessages.logoutFailed);
      console.error(error);
      return;
    }
    accessToken.value = null;
    refreshToken.value = null;
  }
}

const { timestamp, pause, resume } = useTimestamp({ controls: true });
// checks every 5 seconds whether the token should be renewed
const checkInterval = expiryTimeRange / 2;
watchThrottled(
  [timestamp, isLoggedIn],
  async ([currentTimestamp, hasValidRefreshToken]) => {
    if (!hasValidRefreshToken) {
      pause();
      return;
    }
    resume();
    const payload = decodeJwt(accessToken.value);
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
  { throttle: checkInterval, immediate: true }
);
</script>

<template>
  <form
    class="login-wrapper"
    @submit.prevent="changeLoginStatus"
  >
    <button
      :aria-busy="isLoading"
      :data-tooltip="isLoggedIn ? userName : undefined"
      class="outline login-button"
      data-placement="bottom"
    >
      <Icon icon="codicon:account" />
      <span>{{ loginText }}</span>
    </button>
  </form>
</template>

<style scoped>
.login-wrapper {
  display: inline-flex;
  margin-inline: auto;
  gap: 0.5rem;

  .login-button {
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }
}
</style>
