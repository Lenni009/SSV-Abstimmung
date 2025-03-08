import type { VoteResultsResponse } from '@/shared/types/results';
import { csvHead, csvSeparator } from '../variables/export';
import { formatTimestamp } from './time';
import { amountOfValidVotes } from '@/shared/variables/vote';

const createVoteMeta = ({
  isSecret,
  title,
  board,
  voteCreator,
  voteCreationTimestamp,
  autoAbstainAmount,
}: VoteResultsResponse) => `Titel${csvSeparator}${title}
Gremium${csvSeparator}${board}
Erstellt von${csvSeparator}${voteCreator}
Erstellt am${csvSeparator}${formatTimestamp(voteCreationTimestamp)}
Geheim${csvSeparator}${isSecret ? 'Ja' : 'Nein'}
Frühzeitig beendet${csvSeparator}${autoAbstainAmount ? 'Ja' : 'Nein'}
URL${csvSeparator}${window.location.href}`;

// Person1 \n Person2 \n Person3
const createVoterList = ({ presentPeople }: VoteResultsResponse) => `Anwesende Stimmberechtigte:
  ${presentPeople.join('\n')}`;

// 0123456789abcdef
const createResultsHash = (
  resultsHash: string | null
) => `Die Abstimmung kann hier verifiziert werden: ${window.location.href}
  Verifikationscode:${csvSeparator}${resultsHash}`;

// Ja, 3 \n Nein, 2 \n Enthaltung, 1
const createGeneralResultList = ({ voteNumbers, isPersonVote, autoAbstainAmount }: VoteResultsResponse) => {
  const notVotedRow = `${isPersonVote ? 'A' : 'Davon a'}utomatische Enthaltungen (nicht abgestimmt)${csvSeparator}${autoAbstainAmount}`;
  return `Ergebnisse:
  ${Object.entries(voteNumbers)
    .map((item) => item.join(csvSeparator))
    .join('\n')}
    ${autoAbstainAmount ? notVotedRow : ''}`;
};

// Person1, Ja \n Person2, Nein \n Person3, Enthaltung
// Person1, Person1, Person2, Person3 \n Person2, Person1, Person2, \n Person3, Person3
function createDetailedResultsList({ isPersonVote, voteDetails }: VoteResultsResponse) {
  if (!voteDetails) return '';
  return `Detaillierte Ergebnisse:
  Name${(csvSeparator + 'Stimme').repeat(isPersonVote ? amountOfValidVotes : 1)}
    ${voteDetails
      .map((item) => {
        if ('votes' in item) {
          const additionalText = item.hasVoted ? '' : '(nicht abgestimmt)';
          return [`${item.userId} ${additionalText}`, ...item.vote];
        } else {
          return [item.userId, item.vote];
        }
      })
      .map((item) => item.join(csvSeparator))
      .join('\n')}`;
}

const buildResultExportText = (voteData: VoteResultsResponse, resultsHash: string | null) => `${csvHead}
${createVoteMeta(voteData)}

${createVoterList(voteData)}

${createGeneralResultList(voteData)}

${createDetailedResultsList(voteData)}

${createResultsHash(resultsHash)}`;

export function buildExportFile(voteData: VoteResultsResponse, resultsHash: string | null) {
  const { voteCreationTimestamp, title, board } = voteData;
  const text = buildResultExportText(voteData, resultsHash);
  const trimmedText = trimCSVFields(text);

  const textFile = new File([trimmedText], `${formatTimestamp(voteCreationTimestamp)}_${board}_${title}.csv`, {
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
