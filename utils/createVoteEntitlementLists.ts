import { readFile, writeFile } from 'node:fs/promises';
import { hashStringToBase64 } from '../shared/utils/hash.ts';

const fileContent = await readFile('./utils/entitled.txt', 'utf8');
const boards = fileContent.replaceAll('\r', '').split('\n\n');
const structuredContent = await Promise.all(
  boards.filter(Boolean).map(async (board) => {
    // oxlint-disable-next-line unicorn/prefer-array-find
    const [name, ...emails] = board.split('\n').filter(Boolean);
    return [name, await Promise.all(emails.map(async (email) => btoa(await hashStringToBase64(email))))];
  }),
);
const mappingObj: unknown = Object.fromEntries(structuredContent); // unknown is hacky, but I don't care

await writeFile('./utils/entitled.json', JSON.stringify(mappingObj, null, 2), 'utf8');
