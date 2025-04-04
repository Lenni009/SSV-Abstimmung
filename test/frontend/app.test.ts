import { describe, it, expect } from 'vitest';
import { mount, type VueWrapper, RouterLinkStub } from '@vue/test-utils';
import { createRouter, createWebHistory } from 'vue-router';
import App from '@/frontend/App.vue';
import PageHeader from '@/frontend/components/shared/PageHeader.vue';

// Mock routes for testing
const routes = [
  { path: '/some-path', component: App, meta: { isInfoPage: true } },
  { path: '/other-path', component: App },
];

// Create a mock router
const router = createRouter({
  history: createWebHistory(),
  routes,
});

describe('App', () => {
  let wrapper: VueWrapper;

  beforeEach(() => {
    wrapper = mount(App, {
      global: {
        plugins: [router],
        stubs: {
          RouterLink: RouterLinkStub,
        },
      },
    });
  });

  it('renders PageHeader', async () => {
    router.push('/some-path');
    await router.isReady();

    expect(wrapper.findComponent(PageHeader).exists()).toBe(true);
  });

  it('hides footer when isLegalPage is true', async () => {
    router.push('/some-path'); // Assume this route has meta.isInfoPage = true
    await router.isReady();

    expect(wrapper.html()).toMatchSnapshot();
    expect(wrapper.find('footer.footer').exists()).toBe(false);
  });

  it('shows footer when isLegalPage is false', async () => {
    router.push('/other-path'); // Assume this route does not have meta.isInfoPage
    await router.isReady();

    // FIXME: fails for some reason
    expect(wrapper.html()).toMatchSnapshot();
    expect(wrapper.find('footer.footer').exists()).toBe(true);
  });

  it('footer contains correct links', async () => {
    router.push('/other-path'); // Route without meta.isInfoPage
    await router.isReady();

    const footer = wrapper.find('footer.footer');
    const links = footer.findAllComponents(RouterLinkStub);

    // FIXME: fails for some reason
    expect(links[0].props().to).toBe('/transparency');
    expect(links[1].props().to).toBe('/imprint');
    expect(links[2].props().to).toBe('/privacy');
  });
});
