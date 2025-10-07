import { Transaction } from '../models/transaction';

const API_BASE_URL = 'http://localhost:8080/api';

export const transactionService = {
    async getCurrentUserId(): Promise<string> {
        const token = localStorage.getItem('token');
        if (!token) throw new Error('No authentication token found');

        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const decoded = JSON.parse(window.atob(base64));

        if (!decoded?.userId) throw new Error('User ID not found in token');
        return decoded.userId;
    },

    async add(
        transaction: Omit<Transaction, 'id' | 'userId'>,
        type: 'incomes' | 'expenses'
    ): Promise<Transaction> {
        const userId = await this.getCurrentUserId();
        const transactionWithUser = { ...transaction, userId };

        const response = await fetch(`${API_BASE_URL}/${type}/add`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`,
            },
            body: JSON.stringify(transactionWithUser),
        });

        if (!response.ok) {
            throw new Error(`Failed to add ${type}`);
        }
        return response.json();
    },
    async findAll(type: 'incomes' | 'expenses'): Promise<Transaction[]> {
        const userId = await this.getCurrentUserId();
        const response = await fetch(`${API_BASE_URL}/${type}/findByUserId/${userId}`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`,
            },
        });

        if (!response.ok) {
            throw new Error(`Failed to fetch ${type}`);
        }
        return response.json();
    },

    async findById(id: string, type: 'incomes' | 'expenses'): Promise<Transaction> {
        const response = await fetch(`${API_BASE_URL}/${type}/findById/${id}`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`,
            },
        });

        if (!response.ok) {
            throw new Error(`Failed to fetch ${type}`);
        }
        return response.json();
    },

    async update(transaction: Transaction, type: 'incomes' | 'expenses'): Promise<Transaction> {
        const userId = await this.getCurrentUserId();
        if (transaction.userId !== userId) {
            throw new Error(`You can only update your own ${type}`);
        }

        const response = await fetch(`${API_BASE_URL}/${type}/update`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`,
            },
            body: JSON.stringify(transaction),
        });

        if (!response.ok) {
            throw new Error(`Failed to update ${type}`);
        }
        return response.json();
    },

    async delete(id: string, type: 'incomes' | 'expenses'): Promise<void> {
        const response = await fetch(`${API_BASE_URL}/${type}/delete/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`,
            },
        });

        if (!response.ok) {
            throw new Error(`Failed to delete ${type}`);
        }
    },

    async findByDateRange(
        startDate: string,
        endDate: string,
        type: 'incomes' | 'expenses'
    ): Promise<Transaction[]> {
        const response = await fetch(
            `${API_BASE_URL}/${type}/findByDateBetween?startDate=${startDate}&endDate=${endDate}`,
            {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`,
                },
            }
        );

        if (!response.ok) {
            throw new Error(`Failed to fetch ${type} by date range`);
        }
        return response.json();
    },
    async findByDateAfter(
        date: string,
        type: 'incomes' | 'expenses'
    ): Promise<Transaction[]> {
        const response = await fetch(`${API_BASE_URL}/${type}/findByDateAfter?startDate=${date}`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`,
            },
        });

        if (!response.ok) {
            throw new Error(`Failed to fetch ${type} after date`);
        }
        return response.json();
    },

    async findByDateBefore(
        date: string,
        type: 'incomes' | 'expenses'
    ): Promise<Transaction[]> {
        const response = await fetch(`${API_BASE_URL}/${type}/findByDateBefore?endDate=${date}`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`,
            },
        });

        if (!response.ok) {
            throw new Error(`Failed to fetch ${type} before date`);
        }
        return response.json();
    },
}