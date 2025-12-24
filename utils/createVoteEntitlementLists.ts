import { hashStringToBase64 } from '../shared/utils/hash.ts';

const file = Bun.file('./utils/entitled.txt');
const fileContent = await file.text();
const fileContentWithCleanEndings = fileContent.replaceAll('\r', '');
const boards = fileContentWithCleanEndings.split('\n\n');
const boardsWithEmails = boards.filter(Boolean).map((item) => item.split('\n').filter(Boolean));
const structuredContent = await Promise.all(
  boardsWithEmails.map(async (item) => [
    item[0],
    await Promise.all(item.slice(1).map(async (email) => btoa(await hashStringToBase64(email)))),
  ]),
);
const mappingObj = Object.fromEntries(structuredContent);

await Bun.write('./utils/entitled.json', JSON.stringify(mappingObj, null, 2));
