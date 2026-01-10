//D:\surat-menyurat-monorepo\apps\web\types\next-auth.d.ts
import NextAuth from "next-auth";

declare module "next-auth" {
  interface Session {
    backendToken?: string;
    user?: any;
  }

  interface User {
    backendToken?: string;
    user?: any;
  }

  interface JWT {
    backendToken?: string;
    user?: any;
  }
}

