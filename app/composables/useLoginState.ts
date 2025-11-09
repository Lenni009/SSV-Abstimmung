export function useLoginState() {
  const { status } = useAuthState();

  const isLoggedIn = computed(() => status.value === 'authenticated');
  const isLoggedOut = computed(() => status.value === 'unauthenticated');
  const isLoading = computed(() => status.value === 'loading');

  return { isLoggedIn, isLoggedOut, isLoading };
}
