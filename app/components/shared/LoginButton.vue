<script setup lang="ts">
import ProfileDropdown from './ProfileDropdown.vue';
import Dropdown from './Dropdown.vue';

const { loggedIn: isLoggedIn } = useUserSession();

const isOpen = ref(false);
const toggleOpen = useToggle(isOpen);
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

  <Dropdown
    v-else
    v-model="isOpen"
  >
    <template #summary>
      <summary
        class="outline login-button"
        role="button"
      >
        <Icon name="qlementine-icons:user-16" />
        <span>Profil</span>
      </summary>
    </template>

    <template #content>
      <ClientOnly>
        <ProfileDropdown @open-modal="toggleOpen(false)" />
      </ClientOnly>
    </template>
  </Dropdown>
</template>

<style scoped>
.login-button {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}
</style>
