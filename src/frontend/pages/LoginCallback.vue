<script setup lang="ts">
import { onMounted } from 'vue';
import { client } from '../helpers/api';
import router from '../router';
import { useToast } from 'vue-toastification';
import { errorMessages } from '../variables/toastMessages';
import { useJwt } from '../composables/useJwt';

const toast = useToast();

const { accessToken, refreshToken } = useJwt();

const urlParams = new URLSearchParams(window.location.search);
const code = urlParams.get('code');
const state = urlParams.get('state');

const queryEntries = urlParams.entries();
const queryObj = Object.fromEntries(queryEntries);

onMounted(async () => {
  const { data, error } = await client.callback.get({ query: queryObj });
  if (error) {
    toast.error(errorMessages.authFailed);
  }
  accessToken.value = data?.accessToken;
  refreshToken.value = data?.refreshToken;
  router.replace('/');
});
</script>

<template>
  <main>
    <p v-if="!code || !state">Invalid!</p>
  </main>
</template>
