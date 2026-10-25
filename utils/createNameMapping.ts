import { readFile, writeFile } from 'node:fs/promises';
import { hashStringToBase64 } from '../shared/utils/hash.ts';

const fileContent = await readFile('./utils/namemapping.txt', 'utf8');
const fileContentWithCleanEndings = fileContent.replaceAll('\r', '');
const lines = fileContentWithCleanEndings.split('\n');
const structuredContent = lines.filter(Boolean).map((item) => item.split(' '));
const nameMapping = await Promise.all(
  structuredContent.map(async (item) => [btoa(await hashStringToBase64(item[0])), btoa(item.slice(1).join(' '))]),
);
const mappingObj: unknown = Object.fromEntries(nameMapping); // unknown is hacky, but I don't care

await writeFile('./utils/namemapping.json', JSON.stringify(mappingObj, null, 2), 'utf8');
