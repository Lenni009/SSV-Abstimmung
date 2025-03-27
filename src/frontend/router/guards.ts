import type { RouteLocationNormalizedGeneric } from 'vue-router';
import { useToast } from 'vue-toastification';
import { useJwt } from '../composables/useJwt';
import { client } from '../helpers/api';
import { errorMessages } from '../variables/toastMessages';
import { useStorage } from '@vueuse/core';

export function removeQueryParams(to: RouteLocationNormalizedGeneric) {
  if (!Object.keys(to.query).length) return;
  return { query: {} };
}

export async function handleLogin(to: RouteLocationNormalizedGeneric) {
  if (!('code' in to.query) || !('state' in to.query)) return;
  const toast = useToast();
  const { accessToken, refreshToken } = useJwt();
  const { data, error } = await client.callback.get({ query: to.query });
  if (error) toast.error(errorMessages.authFailed);
  accessToken.value = data?.accessToken;
  refreshToken.value = data?.refreshToken;
  const redirectData = redirectToPrevPage(to);
  return redirectData;
}

function redirectToPrevPage(to: RouteLocationNormalizedGeneric) {
  const storedRoute = useStorage('loginRoute', '');
  if (!storedRoute.value || storedRoute.value === to.path) return;
  return { path: storedRoute.value };
}
