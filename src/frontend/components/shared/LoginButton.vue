<script setup lang="ts">
import { computed, ref } from 'vue';
import { Icon } from '@iconify/vue';
import { client } from '../../helpers/api';
import { useAuthState } from '../../composables/useAuthState';
import { useToast } from 'vue-toastification';
import { useJwt } from '../../composables/useJwt';
import { decodeJwt } from 'jose';
import { expiryTimeRange } from '../../variables/jwt';
import { useTimestamp, watchThrottled, computedAsync, useStorage } from '@vueuse/core';
import { errorMessages } from '../../variables/toastMessages';
import { hashStringToBase64 } from '../../helpers/hash';
import { nameOverrides } from '@/shared/variables/nameOverrides';
import { useRoute } from 'vue-router';

const toast = useToast();
const { isLoggedIn } = useAuthState();
const { accessToken, refreshToken } = useJwt();
const storedRoute = useStorage('loginRoute', '');
const route = useRoute();

const isLoading = ref(false);

const userName = computedAsync(async () => {
  if (!accessToken.value) return '';
  const { email, name } = decodeJwt(accessToken.value);
  if (typeof name !== 'string' || typeof email !== 'string') return '';
  const mailHash = await hashStringToBase64(email);
  const preferredUserName = nameOverrides[mailHash] ?? name;
  return preferredUserName;
}, '');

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
    storedRoute.value = route.path;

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
  <button
    :aria-busy="isLoading"
    :data-tooltip="isLoggedIn && userName && !isLoading ? userName : undefined"
    class="outline login-button"
    data-placement="bottom"
    @click="changeLoginStatus"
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
