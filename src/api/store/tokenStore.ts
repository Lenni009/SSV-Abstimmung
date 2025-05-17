import { validateJwtSignature, getJwtActiveState } from '../helpers/keycloak';

class TokenStore {
  readonly #validTokens = new Set<string>();
  readonly #maxAgeInSeconds = 5;

  handleTokenStorage(token: string) {
    this.#validTokens.add(token);
    setTimeout(() => {
      this.#validTokens.delete(token);
    }, this.#maxAgeInSeconds * 1000);
  }

  async verifyToken(token: string) {
    if (this.#validTokens.has(token)) return true;
    const validationData = await Promise.all([validateJwtSignature(token), getJwtActiveState(token)]);
    const [{ isValid }, isActive] = validationData;
    if (isActive && isValid) this.handleTokenStorage(token);
    return validationData;
  }
}

export const tokenStore = new TokenStore();
