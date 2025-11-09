import { generateUserId } from '@@/server/utils/userId';

const file = Bun.file('./utils/namemapping.txt');
const fileContent = await file.text();
const fileContentWithCleanEndings = fileContent.replaceAll('\r', '');
const lines = fileContentWithCleanEndings.split('\n');
const structuredContent = lines.filter(Boolean).map((item) => item.split(' '));
const nameMapping = structuredContent.map((item) => [btoa(generateUserId(item[0])), btoa(item.slice(1).join(' '))]);
const mappingObj = Object.fromEntries(nameMapping);

const path = Bun.file('./utils/namemapping.json');
await Bun.write(path, JSON.stringify(mappingObj, null, 2));
