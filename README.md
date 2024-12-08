# SSV-Wahlen

Web App um Online-Wahlen in den SSV Gremien (StuRa, Fachschaftsräte) zu ermöglichen.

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

The backend is written in TypeScript with the Deno runtime.

The data is stored in a SQLite database managed by Drizzle-ORM.

Node.js is needed to generate the DB tables.

## Project Setup

### Prerequisites

- [Node.js](https://nodejs.org/en)
- [Deno](https://deno.com/)

```sh
npm install

npm run generate
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Type-Check, Compile and Minify for Production

```sh
npm run build
```
