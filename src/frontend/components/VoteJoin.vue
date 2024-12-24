<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthState } from '../composables/useAuthState';

const router = useRouter();

const inputVoteId = ref('');

const { isLoggedIn } = useAuthState();

function joinVote() {
  // TODO: add validation and stuff
  const route = isLoggedIn.value ? 'vote' : 'watch';
  router.push(`/${route}/${inputVoteId.value}`);
}
</script>

<template>
  <article>
    <h2>Abstimmung beitreten/ansehen:</h2>
    <label for="idInput">Abstimmungs-ID:</label>
    <form @submit.prevent="joinVote">
      <fieldset role="group">
        <input
          v-model.trim="inputVoteId"
          id="idInput"
          type="text"
        />
        <button>Beitreten</button>
      </fieldset>
    </form>
  </article>
</template>
