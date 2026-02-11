<script setup lang="ts">
import TransparencySection from '../components/info/TransparencySection.vue';
import { dbSchemaExplanation } from '../variables/dbSchemaExplanation';

definePageMeta({
  isInfoPage: true,
});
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
          rel="noopener"
          target="_blank"
          >HTWK GitLab</a
        >
        einsehbar.
      </p>
      <p>Das Hosting erfolgt über den Server des FSR IM im Zuse-Bau der HTWK.</p>
    </section>

    <TransparencySection title="Datenbank Struktur">
      <template v-for="(table, index) in dbSchemaExplanation">
        <h4 :id="`table-${index}`">{{ table.name }}</h4>
        <p>{{ table.description }}</p>
        <div class="overflow-auto">
          <table
            :aria-labelledby="`table-${index}`"
            class="striped"
          >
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
    </TransparencySection>

    <TransparencySection title="Begriffe und Konzepte">
      <h4>Begriffe</h4>
      <ul>
        <li>Client: Webbrowser einer Person, die die App benutzt</li>
        <li>Server: Zentraler Computer um die Daten der App zu verwalten</li>
        <li>Datenbank: Dauerhafter Speicher für alle Daten der App</li>
        <li>Erstellende Person: Die Person, die die Abstimmung erstellt hat</li>
        <li>
          Teilnehmende / Stimmberechtigte Person: Personen, die abstimmen können. Muss nicht mit den stimmberechtigten
          Personen des Gremiums übereinstimmen.
        </li>
        <li>Zuschauende Person: Nicht stimmberechtigte Personen, die nur zuschauen können</li>
      </ul>

      <h4>Konzepte</h4>
      <p>
        Alle Daten werden dauerhaft in der Datenbank gespeichert und validiert, sodass durch einen Serverabsturz oder
        einen Verbindungsabbruch bei den Nutzenden keine Daten verloren gehen. Der Server hat immer die Autorität über
        die Daten.
      </p>
      <p>Die App unterscheidet mehrere Gruppen:</p>
      <ul>
        <li>Die Person, die die Abstimmung erstellt hat</li>
        <li>Personen, die an der Abstimmung teilnehmen</li>
        <li>Personen, die nur zuschauen</li>
      </ul>
      <p>Je nach Gruppe gibt es unterschiedliche Rechte.</p>
      <p>
        Als erstellende Person kann man alle administrativen Aktionen während der Abstimmung ausführen, solange sie vom
        Abstimmungsfluss vorgesehen sind (man kann z. B. keine Personen blockieren, nachdem die Abstimmung gestartet
        wurde). Man kann auch selber abstimmen.
      </p>
      <p>
        Als teilnehmende Person kann man an der Abstimmung teilnehmen. Dafür muss man eingeloggt sein. Andere Aktionen
        geben einen Fehler zurück.
      </p>
      <p>Wenn man nur zuschaut, gibt der Server bei den meisten irregulären Anfragen direkt einen Fehler zurück.</p>
    </TransparencySection>

    <TransparencySection title="Datenfluss bei einer Abstimmung">
      <h4>Erstellen der Abstimmung</h4>
      <p>
        Die auf der Startseite eingegebenen Daten werden an den Server übermittelt. Dieser erstellt daraufhin einen
        neuen Eintrag in der Datenbank und schickt die neu generierte ID der Abstimmung zurück an die erstellende
        Person.
      </p>
      <p>Sobald die Daten vom Client empfangen wurden, wird automatisch auf die "Lobby" Seite weitergeleitet.</p>
      <p>
        Hier werden die Metadaten der Abstimmung vom Server abgefragt, um festzustellen, ob die Abstimmung evtl. schon
        gestartet wurde.
      </p>
      <p>
        Wenn sich andere Personen mit der Seite verbinden, wird ein neuer Eintrag für Metadaten dieser Person in dieser
        Abstimmung in der Datenbank erstellt.
      </p>
      <p>
        Der erstellende Client fragt automatisch den Berechtigungs-Status der neuen Personen ab und zeigt diese
        entsprechend an. Nur der erstellende Client kann auf diese Daten zugreifen, für alle anderen verweigert der
        Server die Anfrage.
      </p>
      <p>
        Wenn Personen die Verbindung schließen, bleiben sie trotzdem in der Liste. Dadurch sollen potenzielle
        Verbindungsfehler abgefangen werden.
      </p>

      <h4>Abstimmung</h4>
      <p>Wer kein Stimmrecht hat, kann auch nicht auf die Abstimmungsseite zugreifen.</p>
      <p>
        Die Abstimmungsseite bekommt alle Abstimmungsrelevanten Daten vom Server, z. B. ob es eine Personenwahl ist und
        wer die kandidierenden Personen sind.
      </p>
      <p>
        Wenn eine Stimme abgegeben wird, wird sie in der Datenbank mit dem Namen der Person vermerkt. Im Falle einer
        geheimen Wahl wird der Name nicht gespeichert. In jedem Fall wird aber vermerkt, dass die Person abgestimmt hat
        (hasVoted = true).
      </p>
      <p>
        Die zuschauenden Clients fragen daraufhin die Abstimmungszahlen vom Server ab und zeigen diese an (wie viele
        haben abgestimmt, wie viele haben nicht abgestimmt). Hierbei werden nur diese beiden Zahlen gesendet, es werden
        keine Details zu individuellen Stimmen übertragen.
      </p>

      <h4>Beenden der Abstimmung</h4>
      <p>
        Sobald alle stimmberechtigten Personen abgestimmt haben, wird durch den erstellenden Client automatisch die
        Schließung der Abstimmung vom Server angefragt. Die Abstimmung kann auch während der Abstimmung durch die
        erstellende Person geschlossen werden.
      </p>
      <p>
        Im Falle einer manuellen Schließung werden die Stimmen aller stimmberechtigten Personen, die nicht abgestimmt
        haben, auf Enthaltung gesetzt. Der "hasVoted" Wert bleibt false.
      </p>
      <p>
        Falls die Abstimmung öffentlich (nicht geheim) war und der Server die Schließung in die Datenbank eingetragen
        hat, werden alle Clients auf die Ergebnis Seite weitergeleitet.
      </p>
      <p>
        Falls die Abstimmung geheim war, werden die Ergebnisse nur der erstellenden Person angezeigt. Die erstellende
        Person muss die Ergebnisse erst manuell freigeben, bevor die Abstimmung öffentlich eingesehen werden kann.
      </p>
    </TransparencySection>

    <TransparencySection title="Personen Blockieren">
      <p>Blockierte Personen können nicht auf die Abstimmungsseite zugreifen und können nur zuschauen.</p>
      <p>
        Personen werden automatisch durch den Server blockiert, wenn der Beitritt deaktiviert wurde oder sie nicht in
        der Liste der stimmberechtigten Personen stehen. Falls diese Liste leer ist, wird niemand blockiert.
      </p>
      <p>
        Wenn eine Person durch die erstellende Person blockiert wird, ändert der Server den Eintrag dieser Person
        entsprechend in der Datenbank (isEntitled = false). Beim Entblocken wird der Eintrag entsprechend wieder
        zurückgesetzt.
      </p>
    </TransparencySection>

    <TransparencySection title="Ergebnisse">
      <h4>Anzeige der Ergebnisse</h4>
      <p>Die Ergebnisse werden aus der Datenbank abgefragt und in zwei Abfragen an die Clients geschickt:</p>
      <ul>
        <li>Metadaten</li>
        <li>Abstimmungsergebnisse</li>
      </ul>
      <p>In den Abstimmungsergebnissen sind folgende Daten gelistet:</p>
      <ul>
        <li>IDs der stimmberechtigten Personen</li>
        <li>Anzahl der Stimmen für jede Option / jede kandidierende Person</li>
        <li>Anzahl an Personen, die nicht abgestimmt haben, falls die Abstimmung vorzeitig beendet wurde</li>
        <li>Wenn die Abstimmung nicht geheim war: Welche Person wie gestimmt hat</li>
      </ul>
      <p>
        Die Ergebniszahlen werden sortiert. Bei Personenwahlen wird nach Anzahl der Stimmen sortiert, bei normalen
        Abstimmungen gilt die Reihenfolge "Ja-Nein-Enthaltung". Diese Sortierung wird auch für die Erstellung der
        Graphen genutzt.
      </p>
      <p>
        Die Details-Liste wird alphabetisch nach Personenname sortiert. Falls die Abstimmung geheim war, werden nur die
        Personen gelistet, da keine Ergebnisse zugeordnet werden können.
      </p>
      <p>
        Wenn die Anzahl an Personen, die nicht abgestimmt haben, nicht 0 ist, wird die Abstimmung als vorzeitig beendet
        markiert.
      </p>

      <h4>Verifikation von Ergebnissen</h4>
      <p>
        Auf den Ergebnis Seiten und in der exportierten CSV ist ein Verifikationscode gelistet. Dieser kann genutzt
        werden, um die Gültigkeit der Ergebnisse zu überprüfen.
      </p>
      <p>
        Die Metadaten und die Ergebnisse der Abstimmung werden kombiniert und durch einen SHA-256 Hash Algorithmus in
        eine 40-stellige Zeichenfolge konvertiert. Diese Konvertierung kann nicht rückgängig gemacht werden.
      </p>
      <p>
        Die vom Server gesendeten Rohdaten werden erst durch die App validiert, sodass sie ein einheitliches Format
        haben. Dieses Format ist auch über mehrere Versionen der App hinweg konstant. Erst dann wird der
        Verifikationscode aus diesen validierten Daten berechnet. Sortierung und weitere Verarbeitung der Daten findet
        danach statt und ist unabhängig vom Verifikationscode.
      </p>
      <p>
        Jede kleine Änderung der Quelldaten, wie z. B. eine Änderung der Reihenfolge der Ergebnisse, würde einen
        unterschiedlichen Wert produzieren. Dadurch kann zu einem späteren Zeitpunkt sichergestellt werden, dass die
        Abstimmungsergebnisse in der Datenbank unverändert sind.
      </p>
    </TransparencySection>

    <TransparencySection title="Abstimmungen löschen">
      <p>
        Die erstellende Person kann eine Abstimmung löschen, wenn diese noch nicht angefangen hat oder bereits beendet
        wurde.
      </p>
      <p>
        Die Abstimmung kann nur durch die erstellende Person gelöscht werden. Für andere Personen wird der Knopf nicht
        angezeigt.
      </p>
      <p>
        Gelöschte Abstimmungen werden nicht in der Abstimmungsübersicht gelistet und können auch nicht aufgerufen
        werden.
      </p>
      <p>
        Es werden keine Daten aus der Datenbank gelöscht. Die Abstimmung wird in der Datenbank lediglich als gelöscht
        markiert (isDeleted = true).
      </p>
      <p>
        Die Abstimmung kann wiederhergestellt werden, indem diese Markierung in der Datenbank durch die Serveradmins des
        FSR IM entfernt wird.
      </p>
    </TransparencySection>

    <TransparencySection title="Absicherung gegen bösartige Anfragen">
      <p>Die App ist durch mehrere Sicherheitsmechanismen gegen Anfragen mit inkorrekten Daten geschützt.</p>
      <ul>
        <li>Datenvalidierung durch den Server</li>
        <li>Überprüfung auf Rechte und korrekten Abstimmungs-Ablauf</li>
        <li>Daten in Datenbankoperationen werden automatisch unschädlich gemacht</li>
        <li>Vorgaben und Einschränkungen in der Datenbank zu Datentypen und Werten</li>
      </ul>
      <p>
        Der Server validiert jede eingehende Anfrage auf korrekte Form. Wenn die Form nicht eingehalten wird, wird ein
        Fehler zurückgegeben.
      </p>
      <p>
        Wenn dem anfragenden Client die nötigen Rechte fehlen oder die Anfrage nicht in den Ablauf der aktuellen
        Abstimmung passt (z. B. Personen blockieren nachdem die Abstimmung gestartet hat), wird ein Fehler
        zurückgegeben.
      </p>
      <p>
        Das verwendete Datenbanksystem "<a
          href="https://orm.drizzle.team/"
          rel="noopener"
          target="_blank"
          >Drizzle</a
        >" maskiert automatisch alle Parameter, sodass keine SQL Injection möglich ist.
      </p>
      <p>
        Die Datenbank selbst hat strikte Vorgaben zu Datentypen, die in bestimmte Felder eingetragen werden können.
        Außerdem können manche Werte oder Kombinationen von Werten nur 1x in der gesamten Datenbank auftreten.
      </p>
    </TransparencySection>

    <TransparencySection title="Benachrichtigung zu offenen Abstimmungen">
      <p>
        Wenn es Abstimmungen gibt, in denen man noch nicht abgestimmt hat oder die man noch nicht gestartet oder beendet
        hat, bekommt man auf der Startseite der App eine Popup-Benachrichtigung.
      </p>
      <p>
        Dafür werden beim Laden der Seite alle noch ausstehenden Abstimmungen nach folgenden Kriterien geladen. Wenn
        eines der Kriterien wahr ist, wird die Benachrichtigung angezeigt.
      </p>
      <ul>
        <li>Von der Person erstellt UND noch nicht gestartet</li>
        <li>Von der Person erstellt UND noch nicht beendet</li>
        <li>Person ist stimmberechtigt UND hat nicht abgestimmt UND die Abstimmung ist noch nicht beendet</li>
      </ul>
      <p>Basierend darauf, welcher Wert wahr ist, zeigt der angezeigte Link auf die entsprechende Seite.</p>
    </TransparencySection>

    <TransparencySection title="Login">
      <p>
        Der Login erfolgt über die HTWK Server. Das Passwort wird dabei direkt an den HTWK Server übergeben, nicht an
        die Abstimmungs-App. (OAuth)
      </p>
      <p>
        Der Server bekommt nach erfolgreicher Anmeldung einen Schlüssel mit bestimmten Daten der Person, wie Name,
        Nutzername und E-Mail.
      </p>
      <p>
        Der Schlüssel ist durch den HTWK Server signiert. Diese Signatur kann zwar von jeder anderen Person verifiziert,
        allerdings nicht nachgemacht werden. Dadurch ist die Sicherheit des Schlüssels gewährleistet.
      </p>
      <p>
        Der Server speichert nur Name und E-Mail. Mit diesen Daten wird eine neue Session auf dem Server erstellt, die
        innerhalb der App zur Authentifizierung verwendet wird. Auf diese Session können sowohl Client als auch Server
        zugreifen.
      </p>
      <p>
        Um Personen innerhalb der App eindeutig zu identifizieren, wird die E-Mail Adresse mit dem SHA-256 Algorithmus
        gehasht und als base64 Zeichenkette (z. B. "mmhc1cXL1Bbxv1aCCSnvX/ex2TmtutXcWT94TFNTYgg=") in der Datenbank
        neben dem Namen der Person gespeichert. Dadurch werden keine unnötigen privaten Daten direkt gespeichert,
        allerdings kann die Person trotzdem noch mit relativ wenig Aufwand identifiziert werden.
      </p>
    </TransparencySection>

    <TransparencySection title="Namensänderungen">
      <p>
        Du kannst deinen angezeigten Namen ändern, indem du oben rechts auf Profil -> Namen ändern drückst (nur nach
        Login sichtbar).
      </p>
      <p>
        Geänderte Namen werden mit einem * markiert. Dadurch soll verhindert werden, dass sich eine Person als eine
        andere reale Person ausgibt.
      </p>
      <p>
        Auf Anfrage an die im
        <NuxtLink
          to="/imprint"
          target="_blank"
          >Impressum</NuxtLink
        >
        gelistete verantwortliche Person kann diese Markierung entfernt werden.
      </p>
      <p>
        Der Server verschickt bei Anfragen immer nur User IDs in Form einer zufälligen UUID (z. B.
        "019599c4-f06c-7000-a439-96e82600f38b"). Die Clients fragen dann in einer separaten Anfrage die zugehörigen
        Namen an. Dadurch wird sichergestellt, dass nur die relevanten personenbezogenen Daten übertragen werden und die
        Privatsphäre geschützt wird.
      </p>
    </TransparencySection>

    <TransparencySection title="Statische Personenlisten">
      <p>Die App beinhaltet zwei Listen von Personen:</p>
      <ul>
        <li>Namensüberschreibungen</li>
        <li>Stimmberechtigte Personen pro Gremium</li>
      </ul>
      <p>
        Die Liste mit Namensüberschreibungen erlaubt es, die Markierung von geänderten Namen bei bestimmte Personen
        auszublenden. Hierbei wird ein bestimmter Zeitstempel gespeichert, an dem die Markierung entfernt wurde. Wenn
        der Name danach nochmal geändert wird, wird die Markierung wieder angezeigt.
      </p>
      <p>
        Die Liste mit Stimmberechtigten erlaubt eine automatische Zulassung/Blockierung von Personen bei Abstimmungen.
      </p>
      <p>
        Diese Listen sind statisch und müssen direkt im Quellcode geändert werden. Um in eine dieser Listen aufgenommen
        zu werden, bitte die eigene HTWK E-Mail Adresse an die im
        <NuxtLink
          to="/imprint"
          target="_blank"
          >Impressum</NuxtLink
        >
        gelistete verantwortliche Person schicken.
      </p>
      <p>
        Die Listen beinhalten die E-Mail Hashes der Personen, wie sie auch in der Datenbank vorhanden sind. Zum Schutz
        vor Web-Scrapern und -Crawlern sind die Werte auch zusätzlich noch Base64 kodiert, sodass ein zusätzlicher
        Schritt nötig ist, um die Daten zu lesen.
      </p>
    </TransparencySection>
  </main>
</template>

<style scoped>
main {
  margin-block-end: 5rem;
}
</style>
