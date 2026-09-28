/** Transport needs credentials, not user profiles or a particular storage mechanism. */
export interface SessionPort {
  accessToken(): string | null;
  refreshToken(): string | null;
  replaceTokens(
    expectedAccess: string | null,
    expectedRefresh: string,
    access: string,
    refresh: string,
  ): boolean;
  clear(): void;
}
