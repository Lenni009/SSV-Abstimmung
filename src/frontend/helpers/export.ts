import type { VoteResults } from '@/shared/types/results';
import { csvHead, csvSeparator } from '../variables/export';
import { formatTimestamp } from './time';
import { amountOfValidVotes } from '@/shared/variables/vote';
import { booleanToLanguage } from './text';

const createVoteMeta = ({
  isSecret,
  title,
  description,
  board,
  createdBy,
  createdAt,
  autoAbstainAmount,
}: VoteResults) => `Titel${csvSeparator}${title}
Beschreibung${csvSeparator}${description}
Gremium${csvSeparator}${board}
Erstellt von${csvSeparator}${createdBy.userName ?? ''}${createdBy.isNameChanged ? '*' : ''}
Erstellt am${csvSeparator}${formatTimestamp(createdAt)}
Geheim${csvSeparator}${booleanToLanguage(isSecret)}
Vorzeitig beendet${csvSeparator}${booleanToLanguage(Boolean(autoAbstainAmount))}
URL${csvSeparator}${window.location.href}`;

// Person1 \n Person2 \n Person3
function createVoterList({ presentPeople }: VoteResults) {
  const voterList = presentPeople.map((person) => `${person.userName}${person.isNameChanged ? '*' : ''}`).join('\n');
  const voterListSection = `Anwesende Stimmberechtigte:
  ${voterList}`;
  return voterListSection;
}

// 0123456789abcdef
const createResultsHash = (
  resultsHash: string | null
) => `Die Abstimmung kann hier verifiziert werden: ${window.location.href}
  Verifikationscode:${csvSeparator}${resultsHash}`;

// Ja, 3 \n Nein, 2 \n Enthaltung, 1
const createGeneralResultList = ({ voteNumbers, isPersonVote, autoAbstainAmount, presentPeople }: VoteResults) => {
  const notVotedRow = `${isPersonVote ? 'A' : 'Davon a'}utomatische Enthaltungen (nicht abgestimmt)${csvSeparator}${autoAbstainAmount}`;
  const header = `Ergebnisse:`;

  const voteNumberEntries = Object.entries(voteNumbers);
  const voteNumberList = voteNumberEntries.map((item) => item.join(csvSeparator)).join('\n');
  const isSinglePersonVote = voteNumberEntries.length === 1;

  const personName = voteNumberEntries[0][0];
  const achievedVotes = voteNumberEntries[0][1];
  const possibleVotes = presentPeople.length * amountOfValidVotes;
  const isOverHalf = achievedVotes > possibleVotes / 2;
  const isOverHalfText = booleanToLanguage(isOverHalf);
  const numbersForSinglePerson = `Name${csvSeparator}${personName}
  Erhaltene Stimmen${csvSeparator}${achievedVotes}
  Erreichbare Stimmen${csvSeparator}${possibleVotes}
  Mehr als 50% erreicht${csvSeparator}${isOverHalfText}`;

  return `${header}
    ${isSinglePersonVote ? numbersForSinglePerson : voteNumberList}
    ${autoAbstainAmount ? notVotedRow : ''}`;
};

// Person1, Ja \n Person2, Nein \n Person3, Enthaltung
// Person1, Person1, Person2, Person3 \n Person2, Person1, Person2, \n Person3, Person3
function createDetailedResultsList({ isPersonVote, voteDetails }: VoteResults) {
  if (!voteDetails) return '';
  return `Detaillierte Ergebnisse:
  Name${(csvSeparator + 'Stimme').repeat(isPersonVote ? amountOfValidVotes : 1)}
    ${voteDetails
      .map(({ userName, isNameChanged, vote, hasVoted }) => [
        `${userName}${isNameChanged ? '*' : ''}`,
        ...vote.slice(0, isPersonVote ? amountOfValidVotes : 1),
        hasVoted ? '' : '(nicht abgestimmt)',
      ])
      .map((item) => item.map((cell) => cell ?? '').join(csvSeparator))
      .join('\n')}`;
}

const createFooter = () => `*Name angepasst`;

const buildResultExportText = (voteData: VoteResults, resultsHash: string | null) => `${csvHead}
${createVoteMeta(voteData)}

${createVoterList(voteData)}

${createGeneralResultList(voteData)}

${createDetailedResultsList(voteData)}

${createResultsHash(resultsHash)}

${voteData.createdBy.isNameChanged || voteData.presentPeople.some((item) => item.isNameChanged) ? createFooter() : ''}`;

export function buildExportFile(voteData: VoteResults, resultsHash: string | null) {
  const { createdAt, title, board } = voteData;
  const text = buildResultExportText(voteData, resultsHash);
  const trimmedText = trimCSVFields(text);

  const textFile = new File([trimmedText], `${formatTimestamp(createdAt)}_${board}_${title}.csv`, {
    type: 'text/plain',
  });
  return textFile;
}

function trimCSVFields(csv: string) {
  const rows = csv.split('\n');
  const cells = rows.map((row) => row.split(csvSeparator));
  const trimmedCSV = cells.map((row) => row.map((cell) => cell.trim()).join(csvSeparator)).join('\n');
  return trimmedCSV;
}
