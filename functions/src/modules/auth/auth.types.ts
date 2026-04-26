export interface AuthUser {
  uid: string;
  email?: string;
  emailVerified?: boolean;
}

declare module 'express-serve-static-core' {
  interface Request {
    user?: AuthUser;
  }
}
