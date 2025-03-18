import { realmURL } from '../variables/auth';
import { z } from 'zod';

const convertMinutesToSeconds = (minutes: number) => minutes * 60;
const convertSecondsToMilliseconds = (seconds: number) => seconds * 1000;

const KcEndpoints = z.object({
  introspection_endpoint: z.string().trim().nonempty().url(),
  jwks_uri: z.string().trim().nonempty().url(),
});
type KcEndpoints = z.infer<typeof KcEndpoints>;

// 10 minute cached variable
class KeycloakUrlStore {
  readonly #maxAgeInMinutes = 10;
  readonly #maxAgeInSeconds = convertMinutesToSeconds(this.#maxAgeInMinutes);
  readonly #maxAge = convertSecondsToMilliseconds(this.#maxAgeInSeconds);

  #urls: KcEndpoints = {
    introspection_endpoint: '',
    jwks_uri: '',
  };
  #updatedAt = 0;

  async getUrls(): Promise<KcEndpoints> {
    if (Date.now() - this.#updatedAt < this.#maxAge) return this.#urls;
    const configUrl = `${realmURL}/.well-known/openid-configuration`;

    const response = await fetch(configUrl);
    const jsonData: unknown = await response.json();

    const data = KcEndpoints.parse(jsonData);

    this.#urls = data;
    this.#updatedAt = Date.now();

    return this.#urls;
  }
}

export const keycloakUrlStore = new KeycloakUrlStore();
