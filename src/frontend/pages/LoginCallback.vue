<script setup lang="ts">
import { onMounted } from 'vue';
import { client } from '../helpers/api';
import router from '../router';

const urlParams = new URLSearchParams(window.location.search);
const code = urlParams.get('code');
const state = urlParams.get('state');

const queryEntries = urlParams.entries();
const queryObj = Object.fromEntries(queryEntries);
console.log(queryObj);

onMounted(async () => {
  const { error } = await client.callback.get({ query: queryObj });
  console.log(error);
  if (error) return;
  router.replace('/');
});
</script>

<template>
  <main>
    <p v-if="!code || !state">Invalid!</p>
  </main>
</template>
