import { createGlobalState } from '@vueuse/core';
import { computed } from 'vue';
import { useJwt } from './useJwt';
import { decodeJwt } from 'jose';

export const useAuthState = createGlobalState(() => {
  const { refreshToken } = useJwt();
  const isLoggedIn = computed(() => {
    if (!refreshToken.value) return false;
    const payload = decodeJwt(refreshToken.value);
    return (payload.exp ?? 0) * 1000 > Date.now();
  });
  return { isLoggedIn };
});
