import type { VoteResultsResponse } from '@/shared/types/contracts';
import { csvHead, csvSeparator } from '../variables/export';
import { formatTimestamp } from './time';

const createVoteMeta = ({
  isSecret,
  title,
  board,
  voteCreator,
  voteCreationTimestamp,
}: VoteResultsResponse) => `${title}
Gremium${csvSeparator}${board}
Erstellt von${csvSeparator}${voteCreator}
Erstellt am${csvSeparator}${formatTimestamp(voteCreationTimestamp)}
Geheim${csvSeparator}${isSecret ? 'Ja' : 'Nein'}
URL${csvSeparator}${window.location.href}`;

// Person1 \n Person2 \n Person3
const createVoterList = ({ results }: VoteResultsResponse) => `Anwesende Stimmberechtigte:
  ${results.map((item) => item.userId).join('\n')}`;

// Ja, 3 \n Nein, 2 \n Enthaltung, 1
const createGeneralResultList = ({ results, voteNumbers, voteType }: VoteResultsResponse) => {
  const notVoted = results.filter((item) => !item.hasVoted).length;
  const notVotedRow = `Davon automatische Enthaltungen (nicht abgestimmt)${csvSeparator}${voteType === 'normal' ? notVoted : ''}`;
  return `Ergebnisse:
  ${Object.entries(voteNumbers)
    .map((item) => item.join(csvSeparator))
    .join('\n')}
    ${voteType === 'normal' ? notVotedRow : ''}`;
};

// Person1, Ja \n Person2, Nein \n Person3, Enthaltung
// Person1, Person1, Person2, Person3 \n Person2, Person1, Person2, \n Person3, Person3
function createDetailedResultsList({ isSecret, voteType, results }: VoteResultsResponse) {
  if (isSecret) return '';
  return `Detaillierte Ergebnisse:
  Name${(csvSeparator + 'Stimme').repeat(voteType === 'person' ? 3 : 1)}
    ${results
      .map((item) => {
        if ('votes' in item) {
          const additionalText = item.hasVoted ? '' : '(nicht abgestimmt)';
          return [`${item.userId} ${additionalText}`, ...item.votes];
        } else {
          return [item.userId, item.vote];
        }
      })
      .map((item) => item.join(csvSeparator))
      .join('\n')}`;
}

const buildResultExportText = (voteData: VoteResultsResponse) => `${csvHead}
${createVoteMeta(voteData)}

${createVoterList(voteData)}

${createGeneralResultList(voteData)}

${createDetailedResultsList(voteData)}`;

export function buildExportFile(voteData: VoteResultsResponse) {
  const { voteCreationTimestamp, title, board } = voteData;
  const text = buildResultExportText(voteData);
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
