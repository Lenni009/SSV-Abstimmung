import { VueWrapper, mount } from '@vue/test-utils';
import BoardInput from '@/frontend/components/dashboard/BoardInput.vue';
import { beforeEach, describe, expect, it } from 'vitest';

describe('BoardInput', () => {
  let wrapper: VueWrapper;

  beforeEach(() => {
    wrapper = mount(BoardInput);
  });

  it('should render correctly', () => {
    expect(wrapper.html()).toMatchSnapshot();
  });
});
