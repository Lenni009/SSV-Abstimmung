import { useLocalStorage } from '@vueuse/core';

export function useJwt() {
  const token = useLocalStorage('token', '');
  return { token };
}
