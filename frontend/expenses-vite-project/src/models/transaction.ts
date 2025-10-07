export interface Transaction {
    id: string;
    name: string;
    description: string;
    amount: number;
    price?: number; // Optional for Expense only
    category: string;
    date: string;
    userId: string;
}