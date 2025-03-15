/**
 * Converts a boolean to normal language. false -> Nein, true -> Ja
 * @param bool The boolean to act upon
 * @returns Ja/Nein string representing the boolean
 */
export const booleanToLanguage = (bool: boolean) => (bool ? 'Ja' : 'Nein');
