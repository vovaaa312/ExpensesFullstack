// `expenses-vite-project/src/models/user.ts`
export interface User {
    id: string;
    username: string;
    email: string;
    password: string;
    role: 'SYSTEM_USER' | 'SYSTEM_ADMIN';
  //  active: boolean;
}