import { describe, expect, it } from 'vitest';
import BoardInputComponent from '@@/app/components/dashboard/BoardInput.vue';
import { mountSuspended } from '@nuxt/test-utils/runtime';

// oxlint-disable-next-line typescript/no-unsafe-return
const BoardInput = () => BoardInputComponent; // this is really fucked up, but if we don't do it this way, the snapshot will have `[object Object]`
describe(BoardInput, () => {
  it('should render correctly', async () => {
    const component = await mountSuspended(BoardInputComponent);
    expect(component.html()).toMatchSnapshot();
  });
});
