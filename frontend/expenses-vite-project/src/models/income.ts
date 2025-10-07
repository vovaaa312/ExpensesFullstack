import {Transaction} from "./transaction.ts";

export interface  Income extends Transaction {
    // No additional fields; uses Transaction interface directly
}