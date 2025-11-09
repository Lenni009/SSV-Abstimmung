import { generateUserId } from '@@/server/utils/userId';

const file = Bun.file('./utils/entitled.txt');
const fileContent = await file.text();
const fileContentWithCleanEndings = fileContent.replaceAll('\r', '');
const boards = fileContentWithCleanEndings.split('\n\n');
const boardsWithEmails = boards.filter(Boolean).map((item) => item.split('\n').filter(Boolean));
const structuredContent = boardsWithEmails.map((item) => [
  item[0],
  item.slice(1).map((email) => btoa(generateUserId(email))),
]);
const mappingObj = Object.fromEntries(structuredContent);

await Bun.write('./utils/entitled.json', JSON.stringify(mappingObj, null, 2));

export {};
