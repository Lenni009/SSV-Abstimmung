import { toValue, type Reactive, type Ref, ref, watchEffect } from 'vue';
import { getPreferredUserNames } from '../helpers/api';
import type { UserNameObj, UserPublicId } from '@/shared/types/user';

export function useNameMapping(userPublicIds: Ref<UserPublicId[]> | Reactive<UserPublicId[]>) {
  const nameMapping = ref<Record<UserPublicId, UserNameObj>>({});

  watchEffect(async () => {
    const publicIds = toValue(userPublicIds);
    if (!publicIds.length) return;

    const data = await getPreferredUserNames(publicIds);
    if (!data) return;

    nameMapping.value = data;
  });

  return { nameMapping };
}
