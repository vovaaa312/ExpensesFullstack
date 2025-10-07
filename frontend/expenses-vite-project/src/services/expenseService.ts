import { Expense } from '../models/expense';
import { jwtService } from './jwtService';

const API_BASE_URL = 'http://localhost:8080/api/expenses';
export const expenseCategories = [
    'Food',
    'Transport',
    'Entertainment',
    'Utilities',
    'Shopping',
    'Other'
] as const;

export type ExpenseCategory = typeof expenseCategories[number];

export const expenseService = {
    async getCurrentUserId(): Promise<string> {
        const token = localStorage.getItem('token');
        if (!token) throw new Error('No authentication token found');

        const decoded = jwtService.decodeJWT(token);
        if (!decoded?.userId) throw new Error('User ID not found in token');

        return decoded.userId;
    },

    async add(expense: Omit<Expense, 'id' | 'userId'>): Promise<Expense> {
        const userId = await this.getCurrentUserId();
        const expenseWithUser = {
            ...expense,
            userId
        };

        const response = await fetch(`${API_BASE_URL}/add`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify(expenseWithUser)
        });
        if (!response.ok) {
            throw new Error('Failed to add expense');
        }
        return response.json();
    },

    async findAll(): Promise<Expense[]> {
        const userId = await this.getCurrentUserId();
        const response = await fetch(`${API_BASE_URL}/findByUserId/${userId}`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        if (!response.ok) {
            throw new Error('Failed to fetch expenses');
        }
        return response.json();
    },

    async findById(id: string): Promise<Expense> {
        const response = await fetch(`${API_BASE_URL}/findById/${id}`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        if (!response.ok) {
            throw new Error('Failed to fetch expense');
        }
        return response.json();
    },

    async update(expense: Expense): Promise<Expense> {
        const userId = await this.getCurrentUserId();
        if (expense.userId !== userId) {
            throw new Error('You can only update your own expenses');
        }

        const response = await fetch(`${API_BASE_URL}/update`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify(expense)
        });
        if (!response.ok) {
            throw new Error('Failed to update expense');
        }
        return response.json();
    },

    async delete(id: string): Promise<void> {
        const response = await fetch(`${API_BASE_URL}/delete/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        if (!response.ok) {
            throw new Error('Failed to delete expense');
        }
    },

    async findByDateRange(startDate: string, endDate: string): Promise<Expense[]> {
        const response = await fetch(`${API_BASE_URL}/findByDateBetween?startDate=${startDate}&endDate=${endDate}`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        if (!response.ok) {
            throw new Error('Failed to fetch expenses by date range');
        }
        return response.json();
    },

    async findByDateAfter(startDate: string): Promise<Expense[]> {
        const response = await fetch(`${API_BASE_URL}/findByDateAfter?startDate=${startDate}`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        if (!response.ok) {
            throw new Error('Failed to fetch expenses after date');
        }
        return response.json();
    },

    async findByDateBefore(endDate: string): Promise<Expense[]> {
        const response = await fetch(`${API_BASE_URL}/findByDateBefore?endDate=${endDate}`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        if (!response.ok) {
            throw new Error('Failed to fetch expenses before date');
        }
        return response.json();
    }
};