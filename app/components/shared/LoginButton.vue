<script setup lang="ts">
import ProfileDropdown from './ProfileDropdown.vue';
import Dropdown from './Dropdown.vue';
import { authRoute } from '~/variables/authProvider';

const { loggedIn: isLoggedIn } = useUserSession();

const isOpen = ref(false);
const toggleOpen = useToggle(isOpen);
</script>

<template>
  <!-- this must be an a tag and not a NuxtLink. NuxtLink throws 404 -->
  <a
    v-if="!isLoggedIn"
    :href="authRoute"
    class="outline login-button"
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
      <ProfileDropdown @open-modal="toggleOpen(false)" />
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
