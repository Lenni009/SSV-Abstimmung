export const useJoinEnabledState = createGlobalState(() => {
  const isJoinEnabled = ref(true);
  return { isJoinEnabled };
});
