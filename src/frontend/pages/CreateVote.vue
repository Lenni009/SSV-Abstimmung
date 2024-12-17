<script setup lang="ts">
import { useRoute } from 'vue-router';
import VoteSharing from '../components/VoteSharing.vue';
import { computed, ref } from 'vue';

const route = useRoute();

const voteId = computed(() => {
  const id = route.params.id;
  if (typeof id === 'string') return id;
  throw new Error('route id is not a valid string/number');
});

const voteTitle = ref('Ist Gras grün?');

// onMounted(async () => {
// TODO: get vote title from server
// })
</script>

<template>
  <article class="page-header">
    <h2>{{ voteTitle }}</h2>
    <button>Start</button>
  </article>

  <div class="main-content">
    <div class="user-sections">
      <article>
        <h3>Aktive Nutzer:innen</h3>
      </article>
      <article>
        <h3>Blockierte Nutzer:innen</h3>
      </article>
    </div>

    <VoteSharing :vote-id />
  </div>
</template>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: baseline;

  h2 {
    margin: 0;
  }
}

.main-content {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;

  article {
    margin-block-end: 0;
  }

  .user-sections {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    flex: 1;
  }
}
</style>
