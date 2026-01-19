export interface JwtService {
  sign(payload: any, expiresIn?: string): string;
  verify(token: string): any;
}