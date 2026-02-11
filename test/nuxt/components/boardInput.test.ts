import { describe, expect, it } from 'vitest';
import BoardInput from '@@/app/components/dashboard/BoardInput.vue';
import { mountSuspended } from '@nuxt/test-utils/runtime';

describe(BoardInput, () => {
  it('should render correctly', async () => {
    const component = await mountSuspended(BoardInput);
    expect(component.html()).toMatchSnapshot();
  });
});
