<script setup lang="ts">
import { computed, ref } from 'vue';
import Explanation from '../shared/Explanation.vue';
import ExplanationHeader from '../shared/ExplanationHeader.vue';

const props = defineProps<{
  resultsHash: string | null;
}>();

const userHash = ref('');

const hashesMatch = computed(() => userHash.value === props.resultsHash);
</script>

<template>
  <article>
    <ExplanationHeader>
      <h3>Verifikation</h3>
      <Explanation title="Verifikation">
        <p>Hier kannst du feststellen, ob die Ergebnisse einer früheren Abstimmung auf dem Server verändert wurden.</p>
        <p>
          Der Verifikationscode einer Abstimmung wird aus den Abstimmungs-Metadaten und -Ergebnissen berechnet, die vom
          Server geschickt wurden.
        </p>
        <p>
          Diese werden mit einem SHA-256 Algorithmus in einen Hash umgewandelt, der dann hier und in der exportierten
          Datei zu finden ist.
        </p>
        <p>
          Zu einem späteren Zeitpunkt kann man dann den Hash aus der Datei mit dem aktuell berechneten Hash vergleichen
          um sicherzustellen, dass die Ergebnisse nicht verändert wurden. Kleinste Veränderungen in den Quelldaten
          ergeben einen komplett anderen Hash.
        </p>
        <p>
          Das Eingabefeld vergleicht den eingegebenen Text automatisch mit dem berechneten Hash. Wenn beide
          übereinstimmen, ist das Ergebnis gültig. Überschriebene Personennamen verändern den Hash nicht.
        </p>
      </Explanation>
    </ExplanationHeader>
    <label for="verificationCode">Verifikationscode:</label>
    <input
      v-model="userHash"
      :aria-invalid="userHash ? !hashesMatch : undefined"
      autocomplete="off"
      id="verificationCode"
      type="text"
    />
    <p class="m-0 vote-hash">Berechneter Hash dieser Abstimmung: {{ resultsHash }}</p>
  </article>
</template>

<style scoped>
.vote-hash {
  font-size: smaller;
}
</style>
