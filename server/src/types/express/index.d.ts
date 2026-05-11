import 'express';

declare global {
  namespace Express {
    interface UserPayload {
      id: number;
      email: string;
      name: string;
      role: 'admin' | 'user';
    }

    interface Request {
      user?: UserPayload;
      file?: Express.Multer.File;
    }
  }
}

export {};
