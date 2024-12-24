import { createGlobalState } from '@vueuse/core';
import { ref } from 'vue';

export const useAuthState = createGlobalState(() => {
  const isLoggedIn = ref(false);
  return { isLoggedIn };
});
