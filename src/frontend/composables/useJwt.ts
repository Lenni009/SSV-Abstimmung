import { useLocalStorage } from '@vueuse/core';

export function useJwt() {
  const accessToken = useLocalStorage('accessToken', '');
  const refreshToken = useLocalStorage('refreshToken', '');
  return { accessToken, refreshToken };
}
