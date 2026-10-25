import type { UserNameObj, UserPublicId } from '#shared/types/user';
import type { Reactive } from 'vue';
import { getPreferredUserNames } from '../utils/api';

export function useNameMapping(userPublicIds: Ref<UserPublicId[]> | Reactive<UserPublicId[]>) {
  const nameMapping = ref<Record<UserPublicId, UserNameObj>>({});

  // oxlint-disable-next-line typescript/strict-void-return, oxlint-disable-next-line typescript/no-misused-promises -- fuck you
  watchEffect(async () => {
    const publicIds = toValue(userPublicIds);
    if (!publicIds.length) return;

    const data = await getPreferredUserNames([...publicIds]);
    if (!data) return;

    nameMapping.value = data;
  });

  return { nameMapping };
}
