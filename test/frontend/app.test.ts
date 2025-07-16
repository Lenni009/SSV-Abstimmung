import { describe, it, expect, beforeEach } from 'vitest';
import { mount, type VueWrapper, RouterLinkStub } from '@vue/test-utils';
import { createRouter, createWebHistory } from 'vue-router';
import { nextTick } from 'vue';
import App from '@/frontend/App.vue';
import PageHeader from '@/frontend/components/shared/PageHeader.vue';

// Mock routes for testing
const routes = [
  { path: '/some-path', component: { template: '<div>Some Page</div>' }, meta: { isInfoPage: true } },
  { path: '/other-path', component: { template: '<div>Other Page</div>' } },
  { path: '/', component: { template: '<div>Home</div>' } },
];

// Create a mock router
const router = createRouter({
  history: createWebHistory(),
  routes,
});

describe('App', () => {
  let wrapper: VueWrapper;

  beforeEach(async () => {
    // Start on a default route
    await router.push('/');
    await router.isReady();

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
    expect(wrapper.findComponent(PageHeader).exists()).toBe(true);
  });

  it('hides footer when isLegalPage is true', async () => {
    await router.push('/some-path'); // Route with meta.isInfoPage = true
    await router.isReady();
    await nextTick(); // Wait for component to update

    expect(wrapper.find('footer.footer').exists()).toBe(false);
  });

  it('shows footer when isLegalPage is false', async () => {
    await router.push('/other-path'); // Route without meta.isInfoPage
    await router.isReady();
    await nextTick(); // Wait for component to update

    expect(wrapper.find('footer.footer').exists()).toBe(true);
  });

  it('footer contains correct links', async () => {
    await router.push('/other-path'); // Route without meta.isInfoPage
    await router.isReady();
    await nextTick(); // Wait for component to update

    const footer = wrapper.find('footer.footer');
    expect(footer.exists()).toBe(true); // First ensure footer exists

    const links = footer.findAllComponents(RouterLinkStub);

    expect(links[0].props().to).toBe('/transparency');
    expect(links[1].props().to).toBe('/imprint');
    expect(links[2].props().to).toBe('/privacy');
  });
});
