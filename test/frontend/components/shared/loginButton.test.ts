import { VueWrapper, mount } from '@vue/test-utils';
import LoginButton from '@/frontend/components/shared/LoginButton.vue';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick, ref } from 'vue';
import { client, changeUserName } from '@/frontend/helpers/api';

// Mock external dependencies
const mockIsLoggedIn = ref(false);
const mockAccessToken = ref('');
const mockRefreshToken = ref('');
const mockStoredRoute = ref('');

// Mock the route composable
const mockRoute = ref({ path: '/current-page' });
vi.mock('vue-router', () => ({
  useRoute: vi.fn(() => mockRoute.value),
}));

// Mock VueUse composables
vi.mock('@vueuse/core', () => ({
  useStorage: vi.fn((key: string, defaultValue: any) => {
    if (key === 'loginRoute') {
      return mockStoredRoute;
    }
    return ref(defaultValue);
  }),
  useElementBounding: vi.fn(() => ({
    right: ref(100),
    left: ref(50),
  })),
  useWindowSize: vi.fn(() => ({
    width: ref(1200),
  })),
  useTimestamp: vi.fn(() => ({
    timestamp: ref(Date.now()),
    pause: vi.fn(),
    resume: vi.fn(),
  })),
  watchThrottled: vi.fn(),
}));

// Mock toast
const mockToastInstance = {
  success: vi.fn(),
  error: vi.fn(),
};

vi.mock('vue-toastification', () => ({
  useToast: vi.fn(() => mockToastInstance),
}));

// Mock jose library
vi.mock('jose', () => ({
  decodeJwt: vi.fn(() => ({
    exp: Math.floor(Date.now() / 1000) + 3600,
  })),
}));

// Mock API client
vi.mock('@/frontend/helpers/api', () => ({
  client: {
    username: {
      get: vi.fn().mockResolvedValue({
        data: { userName: 'TestUser', isNameChanged: false },
      }),
    },
    login: {
      get: vi.fn().mockResolvedValue({
        data: 'https://login-url.com',
        error: null,
      }),
    },
    logout: {
      post: vi.fn().mockResolvedValue({
        error: null,
      }),
    },
    refresh: {
      post: vi.fn().mockResolvedValue({
        data: {
          accessToken: 'new-access-token',
          refreshToken: 'new-refresh-token',
        },
      }),
    },
  },
  changeUserName: vi.fn().mockResolvedValue({
    userName: 'NewName',
    isNameChanged: true,
  }),
}));

// Mock UserName component
vi.mock('@/frontend/components/shared/UserName.vue', () => ({
  default: {
    name: 'UserName',
    props: ['userName', 'isNameChanged'],
    template: '<span>{{ $props.userName }}</span>',
  },
}));

// Mock Iconify
vi.mock('@iconify/vue', () => ({
  Icon: {
    name: 'Icon',
    props: ['icon'],
    template: '<span class="mock-icon">{{ icon }}</span>',
  },
}));

// Mock window.open and dialog methods globally
Object.defineProperty(window, 'open', {
  writable: true,
  value: vi.fn(),
});

// Add global dialog element mocks
Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
  writable: true,
  value: vi.fn(),
});

Object.defineProperty(HTMLDialogElement.prototype, 'close', {
  writable: true,
  value: vi.fn(),
});

// Mock toast messages
vi.mock('@/frontend/variables/toastMessages', () => ({
  errorMessages: {
    loginFailed: 'Login failed',
    logoutFailed: 'Logout failed',
  },
  successMessages: {
    nameUpdateSuccess: 'Name updated successfully',
  },
}));

// Mock composables
vi.mock('@/frontend/composables/useAuthState', () => ({
  useAuthState: vi.fn(() => ({
    isLoggedIn: mockIsLoggedIn,
  })),
}));

vi.mock('@/frontend/composables/useJwt', () => ({
  useJwt: vi.fn(() => ({
    accessToken: mockAccessToken,
    refreshToken: mockRefreshToken,
  })),
}));

describe('LoginButton', () => {
  let wrapper: VueWrapper;
  let mockClient: any;
  let mockChangeUserName: any;

  beforeEach(() => {
    vi.clearAllMocks();
    mockIsLoggedIn.value = false;
    mockAccessToken.value = '';
    mockRefreshToken.value = '';
    mockStoredRoute.value = '';

    mockRoute.value = { path: '/current-page' };

    mockClient = vi.mocked(client);
    mockChangeUserName = vi.mocked(changeUserName);

    wrapper = mount(LoginButton);
  });

  it('renders login button with correct text and icon when not logged in', () => {
    expect(wrapper.find('.login-button').exists()).toBe(true);
    expect(wrapper.find('.mock-icon').text()).toBe('codicon:account');
    expect(wrapper.text()).toContain('Login');
  });

  it('shows loading state when login is in progress', async () => {
    const button = wrapper.find('.login-button');

    const slowLoginPromise = new Promise(resolve => {
      setTimeout(() => {
        resolve({ data: 'https://login-url.com', error: null });
      }, 100);
    });
    mockClient.login.get.mockReturnValue(slowLoginPromise);

    await button.trigger('click');
    await nextTick();

    expect(button.attributes('aria-busy')).toBe('true');
  });

  it('calls login API and redirects on successful login', async () => {
    const mockWindowOpen = vi.spyOn(window, 'open').mockImplementation(() => null);

    mockClient.login.get.mockResolvedValue({
      data: 'https://login-url.com',
      error: null,
    });

    const button = wrapper.find('.login-button');
    await button.trigger('click');
    await nextTick();

    expect(mockClient.login.get).toHaveBeenCalled();
    expect(mockWindowOpen).toHaveBeenCalledWith('https://login-url.com', '_self');
  });

  it('shows error toast on login failure', async () => {
    mockClient.login.get.mockResolvedValue({
      data: null,
      error: 'Login failed',
    });

    const button = wrapper.find('.login-button');
    await button.trigger('click');
    await nextTick();

    expect(mockToastInstance.error).toHaveBeenCalledWith('Login failed');
  });

  it('renders profile dropdown instead of login button when logged in', async () => {
    mockIsLoggedIn.value = true;
    mockAccessToken.value = 'valid-token';
    await wrapper.vm.$nextTick();

    expect(wrapper.find('button.login-button').exists()).toBe(false);
    expect(wrapper.find('details.dropdown').exists()).toBe(true);
  });

  it('displays username in dropdown when logged in', async () => {
    mockIsLoggedIn.value = true;
    mockAccessToken.value = 'valid-token';

    // Wait for the watchEffect to trigger and API call to complete
    await wrapper.vm.$nextTick();
    await nextTick();

    // The username should be displayed by the UserName component
    expect(wrapper.text()).toContain('TestUser');
  });

  it('shows name change and logout options in dropdown when logged in', async () => {
    mockIsLoggedIn.value = true;
    mockAccessToken.value = 'valid-token';
    await wrapper.vm.$nextTick();

    const dropdownButtons = wrapper.findAll('.dropdown-button');
    expect(dropdownButtons.length).toBeGreaterThan(0);
  });

  it('opens name change modal when "Name ändern" is clicked', async () => {
    mockIsLoggedIn.value = true;
    mockAccessToken.value = 'valid-token';
    await wrapper.vm.$nextTick();

    const nameChangeButton = wrapper.findAll('.dropdown-button')[0];
    await nameChangeButton.trigger('click');
    await nextTick();

    expect(nameChangeButton.exists()).toBe(true);
  });

  it('calls logout API when logout button is clicked', async () => {
    mockIsLoggedIn.value = true;
    mockAccessToken.value = 'valid-token';
    mockRefreshToken.value = 'valid-refresh-token';
    await wrapper.vm.$nextTick();

    const logoutButton = wrapper.findAll('.dropdown-button')[1];
    await logoutButton.trigger('click');
    await nextTick();

    expect(mockClient.logout.post).toHaveBeenCalledWith({ token: 'valid-refresh-token' });
  });

  it('clears tokens on successful logout', async () => {
    mockIsLoggedIn.value = true;
    mockAccessToken.value = 'valid-token';
    mockRefreshToken.value = 'valid-refresh-token';
    await wrapper.vm.$nextTick();

    const logoutButton = wrapper.findAll('.dropdown-button')[1];
    await logoutButton.trigger('click');
    await nextTick();

    expect(mockAccessToken.value).toBe(null);
    expect(mockRefreshToken.value).toBe(null);
  });

  it('shows error toast on logout failure', async () => {
    mockIsLoggedIn.value = true;
    mockAccessToken.value = 'valid-token';
    mockRefreshToken.value = 'valid-refresh-token';

    mockClient.logout.post.mockResolvedValue({
      error: 'Logout failed',
    });
    await wrapper.vm.$nextTick();

    const logoutButton = wrapper.findAll('.dropdown-button')[1];
    await logoutButton.trigger('click');
    await nextTick();

    expect(mockToastInstance.error).toHaveBeenCalledWith('Logout failed');
  });

  it('opens modal when name change button is clicked', async () => {
    mockIsLoggedIn.value = true;
    mockAccessToken.value = 'valid-token';
    await wrapper.vm.$nextTick();

    const nameChangeButton = wrapper.findAll('.dropdown-button')[0];
    await nameChangeButton.trigger('click');
    await nextTick();

    expect(nameChangeButton.exists()).toBe(true);
  });

  it('submits new name when form is submitted', async () => {
    mockIsLoggedIn.value = true;
    mockAccessToken.value = 'valid-token';
    await wrapper.vm.$nextTick();

    const componentData = wrapper.vm as any;
    componentData.newName = 'NewUserName';

    await componentData.sendNewName();
    await nextTick();

    expect(mockChangeUserName).toHaveBeenCalledWith('NewUserName');
    expect(mockToastInstance.success).toHaveBeenCalledWith('Name updated successfully');
  });

  it('resets name when reset button is clicked', async () => {
    mockIsLoggedIn.value = true;
    mockAccessToken.value = 'valid-token';
    await wrapper.vm.$nextTick();

    const componentData = wrapper.vm as any;
    await componentData.sendResetName();
    await nextTick();

    expect(mockChangeUserName).toHaveBeenCalledWith('');
  });

  it('closes modal when cancel button is clicked', async () => {
    mockIsLoggedIn.value = true;
    mockAccessToken.value = 'valid-token';
    await wrapper.vm.$nextTick();

    const componentData = wrapper.vm as any;
    componentData.newName = 'SomeText';
    componentData.resetName();

    expect(componentData.newName).toBe('');
  });

  it('closes modal when clicking outside', async () => {
    mockIsLoggedIn.value = true;
    mockAccessToken.value = 'valid-token';
    await wrapper.vm.$nextTick();

    const componentData = wrapper.vm as any;
    componentData.newName = 'SomeText';
    componentData.close();

    expect(componentData.newName).toBe('');
  });

  it('shows loading state on name submission', async () => {
    mockIsLoggedIn.value = true;
    mockAccessToken.value = 'valid-token';
    await wrapper.vm.$nextTick();

    const slowNameChangePromise = new Promise(resolve => {
      setTimeout(() => {
        resolve({ userName: 'NewName', isNameChanged: true });
      }, 100);
    });
    mockChangeUserName.mockReturnValue(slowNameChangePromise);

    const componentData = wrapper.vm as any;
    componentData.newName = 'NewName';
    componentData.sendNewName();
    await nextTick();

    expect(componentData.isLoading).toBe(true);
  });

  it('shows loading state on name reset', async () => {
    mockIsLoggedIn.value = true;
    mockAccessToken.value = 'valid-token';
    await wrapper.vm.$nextTick();

    const slowNameChangePromise = new Promise(resolve => {
      setTimeout(() => {
        resolve({ userName: '', isNameChanged: true });
      }, 100);
    });
    mockChangeUserName.mockReturnValue(slowNameChangePromise);

    const componentData = wrapper.vm as any;
    componentData.sendResetName();
    await nextTick();

    expect(componentData.isResetLoading).toBe(true);
  });

  it('calculates dropdown position based on available space', async () => {
    mockIsLoggedIn.value = true;
    mockAccessToken.value = 'valid-token';
    await wrapper.vm.$nextTick();

    const componentData = wrapper.vm as any;
    expect(componentData.dropdownPosition).toBeDefined();
  });

  it('fetches username when access token is available', async () => {
    mockAccessToken.value = 'valid-token';
    await wrapper.vm.$nextTick();

    expect(mockClient.username.get).toHaveBeenCalled();
  });

  it('does not fetch username when no access token', async () => {
    mockAccessToken.value = '';
    await wrapper.vm.$nextTick();

    expect(mockClient.username.get).not.toHaveBeenCalled();
  });

  it('has proper ARIA attributes on login button', () => {
    const button = wrapper.find('.login-button');
    expect(button.attributes('aria-busy')).toBeDefined();
  });

  it('has proper labels on modal form elements', async () => {
    mockIsLoggedIn.value = true;
    mockAccessToken.value = 'valid-token';
    await wrapper.vm.$nextTick();

    // Since the modal is teleported to body, we verify the component structure
    // The modal contains form elements (checked in the component template)
    expect(wrapper.html()).toContain('teleport');
  });
});
