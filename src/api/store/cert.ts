import { realmURL } from '../variables/auth';

const convertMinutesToSeconds = (minutes: number) => minutes * 60;
const convertSecondsToMilliseconds = (seconds: number) => seconds * 1000;

// 10 minute cached variable
class CertUrlStore {
  readonly #maxAgeInMinutes = 10;
  readonly #maxAgeInSeconds = convertMinutesToSeconds(this.#maxAgeInMinutes);
  readonly #maxAge = convertSecondsToMilliseconds(this.#maxAgeInSeconds);

  #url = '';
  #updatedAt = 0;

  async getCertUrl(): Promise<string | undefined> {
    if (Date.now() - this.#updatedAt > this.#maxAge && this.#url) return this.#url;
    const configUrl = `${realmURL}/.well-known/openid-configuration`;

    const response = await fetch(configUrl);
    const jsonData: unknown = await response.json();

    if (!jsonData || typeof jsonData !== 'object' || !('jwks_uri' in jsonData) || typeof jsonData.jwks_uri !== 'string')
      return;

    this.#url = jsonData.jwks_uri;
    this.#updatedAt = Date.now();

    return this.#url;
  }
}

export const certUrlStore = new CertUrlStore();
