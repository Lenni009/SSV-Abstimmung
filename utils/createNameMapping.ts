import { hashStringToBase64 } from '../shared/utils/hash.ts';

const file = Bun.file('./utils/namemapping.txt');
const fileContent = await file.text();
const fileContentWithCleanEndings = fileContent.replaceAll('\r', '');
const lines = fileContentWithCleanEndings.split('\n');
const structuredContent = lines.filter(Boolean).map((item) => item.split(' '));
const nameMapping = await Promise.all(
  structuredContent.map(async (item) => [btoa(await hashStringToBase64(item[0])), btoa(item.slice(1).join(' '))]),
);
const mappingObj = Object.fromEntries(nameMapping);

const path = Bun.file('./utils/namemapping.json');
await Bun.write(path, JSON.stringify(mappingObj, null, 2));
