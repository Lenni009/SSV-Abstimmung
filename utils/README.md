# List Generation Utils

Here are utilities to generate the data for `/server/variables/entitledToVote.ts` and `/server/variables/nameOverrides.ts`.

## Prerequisites

The scripts expect txt files to be put in this directory. They should be called `entitled.txt` and `namemapping.txt`. The script normalises `CRLF` line endings to `LF`.

### File Structure

#### entitled.txt

The board followed by the E-Mail addresses of the vote entitled people. Boards are separated by an empty line.

```
FSR IM
name1@stud.htwk-leipzig.de
name2@stud.htwk-leipzig.de
name3@stud.htwk-leipzig.de

StuRa
name1@stud.htwk-leipzig.de
name2@stud.htwk-leipzig.de
```

#### namemapping.txt

The E-Mail address followed by the preferred name, all in one line, separated by spaces. Anything after the E-Mail is treated as the preferred name.

```
name1@stud.htwk-leipzig.de firstname lastname
name2@stud.htwk-leipzig.de firstname lastname
```

## Running the scripts

The scripts need to be executed from the source directory, where the package.json file is located.

They will generate JSON files in this directory.

To execute them, run:

```bash
deno --allow-read --allow-write utils/createNameMapping.ts
```

```bash
deno --allow-read --allow-write utils/createVoteEntitlementLists.ts
```
