<script setup lang="ts">
definePageMeta({
  isInfoPage: true,
});

const isDark = useDark();
</script>

<template>
  <main>
    <h2>Impressum</h2>

    <section>
      <h3>Postanschrift</h3>

      <div>HTWK Leipzig</div>
      <div>Fachschaftsrat Informatik & Medien</div>
      <div>Postfach 30 11 66</div>
      <div>04251 Leipzig</div>
    </section>

    <section>
      <h3>Verantwortlicher der Webseite</h3>

      <p>Lennart Yaguboglu</p>

      <ul>
        <li>
          Email: <a href="mailto:lennart.yaguboglu@stud.htwk-leipzig.de">lennart.yaguboglu@stud.htwk-leipzig.de</a>
        </li>
        <li>
          Discord:
          <a
            href="https://discord.gg/Z3gcuy7ZB5"
            rel="noopener"
            target="_blank"
            >HTWK Software Discord Server (Lenni)</a
          >
        </li>
        <li>
          GitLab:
          <a
            href="https://gitlab.dit.htwk-leipzig.de/htwk-software/ssv-abstimmung"
            rel="noopener"
            target="_blank"
            >GitLab Repository</a
          >
        </li>
      </ul>
    </section>

    <section>
      <h3>Haftungsausschluss</h3>

      <p>
        Die Funktionen der SSV-Abstimmungs App wurden mit größter Sorgfalt getestet. Es können dennoch Bugs und Fehler
        auftreten. Diese können an die oben angegebenen Kontaktdaten gemeldet werden.
      </p>
    </section>
  </main>

  <hr />

  <footer class="footer">
    <a
      href="https://fsrim.htwk-leipzig.de/der-fachschaftsrat"
      rel="noopener"
      target="_blank"
    >
      <ClientOnly>
        <img
          :class="{ invert: isDark }"
          alt="Fachschaftsrat Informatik und Medien Logo"
          src="../assets/Logo_FSRIM_Transparent.png"
        />
      </ClientOnly>
    </a>
  </footer>
</template>

<style scoped>
.footer {
  margin-inline: auto;
  width: 500px;
  max-width: 100%;
  margin-block: 3rem;
}

.invert {
  filter: invert(1);
}
</style>
