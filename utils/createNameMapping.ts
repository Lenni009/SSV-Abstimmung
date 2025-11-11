import { hashStringToBase64 } from '../shared/utils/hash.ts';

const fileContent = Deno.readTextFileSync('./utils/namemapping.txt');
const fileContentWithCleanEndings = fileContent.replaceAll('\r', '');
const lines = fileContentWithCleanEndings.split('\n');
const structuredContent = lines.filter(Boolean).map((item) => item.split(' '));
const nameMapping = await Promise.all(
  structuredContent.map(async (item) => [btoa(await hashStringToBase64(item[0])), btoa(item.slice(1).join(' '))])
);
const mappingObj = Object.fromEntries(nameMapping);

Deno.writeTextFileSync('./utils/namemapping.json', JSON.stringify(mappingObj, null, 2));
