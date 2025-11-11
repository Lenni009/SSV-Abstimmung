# SSV-Abstimmung

Web app to enable online voting in the SSV boards (StuRa, FSRä).

The app was approved in the 2nd ordinary StuRa meeting of the 2025/2026 term on 2025-04-16.

## Features

- Votes with yes/no/abstain
- Person votes with up to 3 votes per person entitled to vote
- Both optionally as a secret votes
- HTWK login integration
- All voting results are public
- Join a vote via link, QR code or numerical voting ID
- People who have joined can be blocked/admitted
- Option to export the results to a CSV file
- Subsequent verification of the results possible via a hash (included in the exported CSV)
- List of people entitled to vote per board can be defined in advance in the code so that only these people are admitted and all others are automatically blocked
- Displayed names can be customised (e. g. in the case of deadnames for trans people).

## Secrecy

Votes can be made secret, so voting results are not linked to the participating people.

This is done by not storing any user identifier next to the vote itself.

On normal votes, each cast vote has a personal identifier next to it. Secret votes do not have that and therefore cannot be traced back to a person. There also aren't any server logs that could be used to map a vote to a person.

It is still tracked that someone *has* voted, but it is not tracked *for what* that person voted.

You can read more about the topic here: https://vote.fsr.imn.htwk-leipzig.de/transparency

## Architecture

The app is written with the Nuxt metaframework.

### Frontend

The frontend is written with Vue.js and TypeScript.

### Backend

The backend is written in TypeScript with the Deno runtime.

The data is stored in a SQLite database managed by Drizzle-ORM. The web server is handled by Nuxt which uses Nitro which internally uses h3.

## Project Setup

### Prerequisites

- [Deno](https://deno.com/)

```sh
deno install
```

### Compile and Hot-Reload for Development

```sh
deno run dev
```

### Graphically View Database

```sh
deno run view-db
```

### Create DB Migration Files

```sh
deno run generate
```

### Type-Check, Compile and Minify for Production

```sh
deno run build
```
