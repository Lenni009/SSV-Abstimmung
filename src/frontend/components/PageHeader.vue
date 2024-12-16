<script setup lang="ts">
import LoginButton from './LoginButton.vue';
</script>

<template>
  <header>
    <nav>
      <ul>
        <li><h1>SSV-Abstimmung</h1></li>
      </ul>
      <ul>
        <li>
          <LoginButton />
        </li>
      </ul>
    </nav>
  </header>
</template>

<style scoped>
h1 {
  margin: 0;
}
</style>
