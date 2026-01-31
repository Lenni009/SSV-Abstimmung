import { mountSuspended } from '@nuxt/test-utils/runtime';
import BoardInput from '@@/app/components/dashboard/BoardInput.vue';
import { describe, expect, it } from 'vitest';

describe('BoardInput', () => {
  it('should render correctly', async () => {
    const component = await mountSuspended(BoardInput);
    expect(component.html()).toMatchSnapshot();
  });
});
