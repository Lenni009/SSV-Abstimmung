import { toValue, type Reactive, type Ref, ref, watchEffect } from 'vue';
import { getPreferredUserNames } from '../helpers/api';

export function useNameMapping(indices: Ref<number[]> | Reactive<number[]>): {
  nameMapping: Ref<Record<number, string>>;
} {
  const nameMapping = ref<Record<number, string>>({});

  watchEffect(async () => {
    const indicesValue = toValue(indices);
    if (!indicesValue.length) return;

    const data = await getPreferredUserNames(indicesValue);
    if (!data) return;

    nameMapping.value = data;
  });

  return { nameMapping };
}
