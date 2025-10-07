import {Transaction} from "./transaction.ts";

export interface Expense extends Transaction {
    price: number; // Required for Expense
}