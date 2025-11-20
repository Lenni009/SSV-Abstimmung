<script setup lang="ts">
import ProfileDropdown from './ProfileDropdown.vue';

const { loggedIn: isLoggedIn } = useUserSession();

const profileDropdown = useTemplateRef('profile-dropdown');
const { right, left } = useElementBounding(profileDropdown);
const { width } = useWindowSize();

const dropdownPosition = computed(() => (left.value < width.value - right.value ? 'ltr' : 'rtl'));

function close() {
  if (profileDropdown.value) profileDropdown.value.open = false;
}
</script>

<template>
  <!-- this must be an a tag and not a NuxtLink. NuxtLink throws 404 -->
  <a
    v-if="!isLoggedIn"
    class="outline login-button"
    href="/auth/keycloak"
    role="button"
  >
    <Icon name="qlementine-icons:user-16" />
    <span>Login</span>
  </a>

  <details
    v-else
    class="dropdown"
    ref="profile-dropdown"
  >
    <summary
      class="outline login-button"
      role="button"
    >
      <Icon name="qlementine-icons:user-16" />
      <span>Profil</span>
    </summary>

    <ClientOnly>
      <ProfileDropdown
        :dropdown-position
        @open-modal="close"
      />
    </ClientOnly>
  </details>
</template>

<style scoped>
.login-button {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.dropdown {
  margin: 0;

  &::details-content {
    display: block;
    position: relative;
  }
}
</style>
