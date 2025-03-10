<script setup lang="ts">
import { dbSchemaExplanation } from '../variables/dbSchemaExplanation';
</script>

<template>
  <main>
    <h2>Transparenz</h2>

    <section>
      <p>
        Diese Seite dient dazu, die grundlegenden Datenflüsse innerhalb der App zu erklären, um Transparenz und
        Vertrauen zu schaffen.
      </p>
      <p>
        Der gesamte Source Code ist öffentlich im
        <a
          href="https://gitlab.dit.htwk-leipzig.de/htwk-software/ssv-abstimmung"
          rel="noopener noreferrer"
          target="_blank"
          >HTWK GitLab</a
        >
        einsehbar.
      </p>
      <p>Das Hosting erfolgt über den Server des FSR IM im Zuse-Bau der HTWK.</p>
    </section>

    <section>
      <details>
        <summary
          class="outline secondary"
          role="button"
        >
          <h3 class="m-0">Datenbank Struktur</h3>
        </summary>

        <template v-for="table in dbSchemaExplanation">
          <h4>{{ table.name }}</h4>
          <p>{{ table.description }}</p>
          <div class="overflow-auto">
            <table class="striped">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Datentyp</th>
                  <th>Beschreibung</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="field in table.fields">
                  <td>{{ field.name }}</td>
                  <td>{{ field.type }} {{ field.nullable ? '/ Leer' : '' }}</td>
                  <td>{{ field.description }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </template>
      </details>
    </section>

    <section>
      <details>
        <summary
          class="outline secondary"
          role="button"
        >
          <h3>some header</h3>
        </summary>
        <p>content!</p>
      </details>
    </section>
  </main>
</template>

<style scoped>
main {
  margin-block-end: 5rem;
}

details > :not(summary) {
  margin-inline: 1rem;
}

h3 {
  display: inline;
}
</style>
