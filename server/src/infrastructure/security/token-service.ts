export interface ITokenService {
  createToken(userId: string): string;
  verifyToken(token: string): string;
}
