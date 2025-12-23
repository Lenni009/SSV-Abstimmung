interface DBSchemaExplanation {
  name: string;
  description: string;
  fields: {
    name: string;
    type: 'Zahl' | 'Wahr/Falsch' | 'Wort' | 'Datum';
    nullable?: boolean;
    description: string;
  }[];
}

export const dbSchemaExplanation: DBSchemaExplanation[] = [
  {
    name: 'voteData',
    description: 'Metadaten der Abstimmungen',
    fields: [
      {
        name: 'id',
        type: 'Zahl',
        description:
          'Eindeutige Identifikation der Zeile in der Tabelle. Wird in der App als "Abstimmungs-ID" angezeigt.',
      },
      {
        name: 'title',
        type: 'Wort',
        description: 'Titel der Abstimmung',
      },
      {
        name: 'description',
        type: 'Wort',
        description: 'Beschreibung der Abstimmung',
      },
      {
        name: 'board',
        type: 'Wort',
        description: 'Name der Gremiums (was bei der Erstellung in das "Gremium" Feld eingegeben wurde)',
      },
      {
        name: 'isPersonVote',
        type: 'Wahr/Falsch',
        description: 'Ob die Abstimmung eine Personenwahl ist',
      },
      {
        name: 'isSecret',
        type: 'Wahr/Falsch',
        description: 'Ob die Abstimmung geheim ist',
      },
      {
        name: 'isJoinEnabled',
        type: 'Wahr/Falsch',
        description:
          'Ob man der Abstimmung noch beitreten kann. Wenn falsch, werden alle neuen Personen automatisch blockiert.',
      },
      {
        name: 'hasStarted',
        type: 'Wahr/Falsch',
        description: 'Ob die Abstimmung gestartet wurde',
      },
      {
        name: 'isClosed',
        type: 'Wahr/Falsch',
        description: 'Ob die Abstimmung geschlossen wurde',
      },
      {
        name: 'isPublished',
        type: 'Wahr/Falsch',
        description: 'Ob die Ergebnisse der Abstimmung veröffentlicht wurden',
      },
      {
        name: 'isDeleted',
        type: 'Wahr/Falsch',
        description: 'Ob die Abstimmung als gelöscht markiert wurde',
      },
      {
        name: 'createdBy',
        type: 'Wort',
        description: 'Name der Person, die die Abstimmung erstellt hat',
      },
      {
        name: 'createdAt',
        type: 'Datum',
        description: 'Zeitstempel der Erstellung der Abstimmung (Unix Timestamp)',
      },
    ],
  },
  {
    name: 'userVotes',
    description: 'Metadaten zu den Teilnehmenden der Abstimmung',
    fields: [
      {
        name: 'id',
        type: 'Zahl',
        description: 'Eindeutige Identifikation der Zeile in der Tabelle',
      },
      {
        name: 'userId',
        type: 'Wort',
        description: 'userId der Person. Kommt in Kombination mit `voteId` nur 1x vor.',
      },
      {
        name: 'voteId',
        type: 'Zahl',
        description: 'ID der Abstimmung. Kommt in Kombination mit `userId` nur 1x vor.',
      },
      {
        name: 'isEntitled',
        type: 'Wahr/Falsch',
        description:
          'Ob die Person berechtigt ist, an der Abstimmung teilzunehmen. Wird erst bei Abstimmungsbeginn gesetzt.',
      },
      {
        name: 'hasVoted',
        type: 'Wahr/Falsch',
        description: 'Ob die Person abgestimmt hat',
      },
      {
        name: 'isBlocked',
        type: 'Wahr/Falsch',
        description: 'Ob die Person blockiert wurde',
      },
    ],
  },
  {
    name: 'normalVotes',
    description: 'Stimmen zu normalen Abstimmungen',
    fields: [
      {
        name: 'id',
        type: 'Zahl',
        description: 'Eindeutige Identifikation der Zeile in der Tabelle',
      },
      {
        name: 'userId',
        type: 'Wort',
        nullable: true,
        description: 'userId der Person, die die Stimme abgegeben hat. Wird bei geheimen Abstimmungen leer gelassen.',
      },
      {
        name: 'voteId',
        type: 'Zahl',
        description: 'ID der Abstimmung, zu der die Stimme gehört',
      },
      {
        name: 'agree',
        type: 'Wahr/Falsch',
        description: 'Wahr, wenn die Stimme "Ja" ist',
      },
      {
        name: 'disagree',
        type: 'Wahr/Falsch',
        description: 'Wahr, wenn die Stimme "Nein" ist',
      },
      {
        name: 'abstain',
        type: 'Wahr/Falsch',
        description:
          'Wahr, wenn die Stimme "Enthaltung" ist oder die Abstimmung vorzeitig beendet und nicht abgestimmt wurde',
      },
    ],
  },
  {
    name: 'personVotes',
    description: 'Stimmen zu Personenwahlen',
    fields: [
      {
        name: 'id',
        type: 'Zahl',
        description: 'Eindeutige Identifikation der Zeile in der Tabelle',
      },
      {
        name: 'userId',
        type: 'Wort',
        nullable: true,
        description: 'userId der Person, die die Stimme abgegeben hat. Wird bei geheimen Abstimmungen leer gelassen.',
      },
      {
        name: 'voteId',
        type: 'Zahl',
        description: 'ID der Abstimmung, zu der die Stimme gehört',
      },
      {
        name: 'vote0',
        type: 'Wort',
        nullable: true,
        description: 'Name der Person, für die die erste Stimme abgegeben wurde',
      },
      {
        name: 'vote1',
        type: 'Wort',
        nullable: true,
        description: 'Name der Person, für die die zweite Stimme abgegeben wurde',
      },
      {
        name: 'vote2',
        type: 'Wort',
        nullable: true,
        description: 'Name der Person, für die die dritte Stimme abgegeben wurde',
      },
    ],
  },
  {
    name: 'voteCandidates',
    description: 'Namen der kandidierenden Personen für jede Personenwahl',
    fields: [
      {
        name: 'id',
        type: 'Zahl',
        description: 'Eindeutige Identifikation der Zeile in der Tabelle',
      },
      {
        name: 'voteId',
        type: 'Zahl',
        description: 'ID der Abstimmung, zu der die Kandidatur gehört',
      },
      {
        name: 'candidate',
        type: 'Wort',
        description: 'Name der kandidierenden Person',
      },
    ],
  },
  {
    name: 'users',
    description: 'Alle angemeldeten Personen',
    fields: [
      {
        name: 'id',
        type: 'Wort',
        description:
          'Eindeutige Identifikation der Zeile in der Tabelle. Nutzt eine zufällige UUIDv7 (z. B. "0192ce11-26d5-7dc3-9305-1426de888c5a"). Wenn Informationen mit anderen Personen geteilt werden, wird dieses Feld genutzt.',
      },
      {
        name: 'userName',
        type: 'Wort',
        description: 'Name der Person',
      },
      {
        name: 'userId',
        type: 'Wort',
        description:
          'Einzigartige Zeichenkombination für diese Person, basierend auf der E-Mail Adresse. Wird zur Identifizierung der Person innerhalb der Datenbank genutzt.',
      },
      {
        name: 'customName',
        type: 'Wort',
        description: 'Name, den sich die Person selbst gegeben hat.',
      },
      {
        name: 'changedAt',
        type: 'Datum',
        description: 'Zeitstempel, an dem der Name geändert wurde.',
      },
    ],
  },
  {
    name: 'ignoredVotes',
    description: 'Abstimmungen, über die auf dem Hauptbildschirm nicht mehr informiert werden soll',
    fields: [
      {
        name: 'id',
        type: 'Zahl',
        description: 'Eindeutige Identifikation der Zeile in der Tabelle',
      },
      {
        name: 'userId',
        type: 'Wort',
        description: 'userId der Person, für die die Abstimmung nicht mehr angezeigt werden soll',
      },
      {
        name: 'voteId',
        type: 'Zahl',
        description: 'ID der Abstimmung, die nicht mehr angezeigt werden soll',
      },
    ],
  },
];
