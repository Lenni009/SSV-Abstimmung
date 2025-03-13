<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { Icon } from '@iconify/vue';
// import type { LoginRequest } from '@/shared/types/auth';
import { client } from '../helpers/api';
import { useAuthState } from '../composables/useAuthState';
import { useToast } from 'vue-toastification';
import { useJwt } from '../composables/useJwt';
import { decodeJwt } from 'jose';
// import { errorMessages } from '../variables/toastMessages';
// import router from '../router';

const { accessToken, refreshToken } = useJwt();

const userName = computed(() => {
  if (!accessToken.value) return '';
  const { name } = decodeJwt(accessToken.value);
  return typeof name === 'string' ? name : '';
});

const { isLoggedIn } = useAuthState();
const loginText = computed(() => (isLoggedIn.value ? 'Logout' : 'Login'));

// const isDevEnv = import.meta.env.DEV;

const toast = useToast();

async function changeLoginStatus() {
  if (!isLoggedIn.value) {
    const { data: url, error } = await client.login.get();
    if (!url) {
      toast.error('Login Failed');
      console.error(error);
      return;
    }

    // console.log(res.headers.get('location'));

    // router.push(url);

    window.open(url, '_self');
  } else {
    const { error } = await client.logout.post({ token: refreshToken.value });
    if (error) return;
    accessToken.value = null;
    refreshToken.value = null;
    isLoggedIn.value = false;
  }

  // if (!isDevEnv) return;
  // if (!isLoggedIn.value) {
  //   const loginRequestBody: LoginRequest = {
  //     userName: userName.value,
  //   };

  //   const { error } = await client.login.post(loginRequestBody);

  //   if (!error) {
  //     isLoggedIn.value = !isLoggedIn.value;
  //   } else {
  //     toast.error(errorMessages.loginFailed);
  //   }
  // } else {
  //   const { error } = await client.logout.post(undefined);
  //   if (!error) {
  //     isLoggedIn.value = !isLoggedIn.value;
  //     userName.value = '';
  //   } else {
  //     toast.error(errorMessages.logoutFailed);
  //   }
  // }
}

// onMounted(async () => {
//   const { error } = await client.auth.get();

//   // isLoggedIn.value = Boolean(data);
//   // userName.value = data?.userId ?? '';
// });

onMounted(async () => {
  const { data, error } = await client.refresh.post({
    token: refreshToken.value,
  });
  accessToken.value = data?.accessToken;
  refreshToken.value = data?.refreshToken;
  isLoggedIn.value = !error;
});
</script>

<template>
  <form
    class="login-wrapper"
    @submit.prevent="changeLoginStatus"
  >
    <button
      :data-tooltip="isLoggedIn ? userName : undefined"
      class="outline login-button"
      data-placement="bottom"
    >
      <Icon icon="codicon:account" />
      <span>{{ loginText }}</span>
    </button>
    <!-- TODO: when HTWK login is ready, make this dev only -->
    <!-- <input
      v-model.trim="userName"
      autocomplete="off"
      placeholder="Fake Username"
      type="text"
    /> -->
  </form>
</template>

<style scoped>
.login-wrapper {
  display: flex;
  gap: 0.5rem;

  .login-button {
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }
}
</style>
