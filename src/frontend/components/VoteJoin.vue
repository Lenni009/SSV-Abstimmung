<script setup lang="ts">
import { ref } from 'vue';

const inputVoteId = ref('');

function joinVote() {}
</script>

<template>
  <article>
    <h2>Abstimmung beitreten/ansehen:</h2>
    <label for="idInput">Abstimmungs-ID</label>
    <form @submit.prevent="joinVote">
      <fieldset role="group">
        <input
          v-model="inputVoteId"
          id="idInput"
          type="text"
        />
        <button>Beitreten</button>
      </fieldset>
    </form>
  </article>
</template>
