# SSV-Abstimmung

Web App um Online-Abstimmungen in den SSV Gremien (StuRa, Fachschaftsräte) zu ermöglichen.

Die Software erfüllt die Voraussetzungen des StuRa für Online Wahlen:

- Möglichkeit zur Erstellung einer Sitzung
- Möglichkeit der Anwesenheitsbestätigung zu einer Sitzung
- Möglichkeit von geheimen und offenen Ja/Nein/Enthaltung-Abstimmungen
- Möglichkeit von geheimen und offenen Personenwahlen mit bis zu drei Stimmen
- Möglichkeit einen Antrag zum Verfahren zu stellen
- Möglichkeit zum Export von Anwesenheitslisten und Abstimmungs- bzw. Wahlergebnissen

## Architecture

### Frontend

The frontend is written with Vue.js and TypeScript.

### Backend

The backend is written in TypeScript with the Bun runtime.

The data is stored in a SQLite database managed by Drizzle-ORM. The web server is created with Elysia.

## Project Setup

### Prerequisites

- [Bun](https://bun.sh/)

```sh
bun install

bun run generate
```

### Compile and Hot-Reload for Development

```sh
bun run dev
```
### Graphically view Database

```sh
bun run view-db
```

### Type-Check, Compile and Minify for Production

```sh
bun run build
```
