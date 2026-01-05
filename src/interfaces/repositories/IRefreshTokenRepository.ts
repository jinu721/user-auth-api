export interface RefreshTokenData {
  userId: string;
  token: string;
  expiresAt: Date;
}

export interface IRefreshTokenRepository {
  create(tokenData: RefreshTokenData): Promise<void>;
  findByToken(token: string): Promise<RefreshTokenData | null>;
  deleteByToken(token: string): Promise<boolean>;
  deleteByUserId(userId: string): Promise<boolean>;
  deleteExpiredTokens(): Promise<number>;
}