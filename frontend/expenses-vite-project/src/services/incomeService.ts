import { Income } from '../models/income';
import { jwtService } from './jwtService';

const API_BASE_URL = 'http://localhost:8080/api/incomes';
export const incomeCategories = [
    'Salary',
    'Bonus',
    'Gift',
    'Other'
] as const;

export type IncomeCategory = typeof incomeCategories[number];

export const incomeService = {
    async getCurrentUserId(): Promise<string> {
        const token = localStorage.getItem('token');
        if (!token) throw new Error('No authentication token found');

        const decoded = jwtService.decodeJWT(token);
        if (!decoded?.userId) throw new Error('User ID not found in token');

        return decoded.userId;
    },

    async add(income: Omit<Income, 'id' | 'userId'>): Promise<Income> {
        const userId = await this.getCurrentUserId();
        const incomeWithUser = {
            ...income,
            userId
        };

        const response = await fetch(`${API_BASE_URL}/add`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify(incomeWithUser)
        });
        if (!response.ok) {
            throw new Error('Failed to add income');
        }
        return response.json();
    },

    async findAll(): Promise<Income[]> {
        const userId = await this.getCurrentUserId();
        const response = await fetch(`${API_BASE_URL}/findByUserId/${userId}`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        if (!response.ok) {
            throw new Error('Failed to fetch incomes');
        }
        return response.json();
    },

    async findById(id: string): Promise<Income> {
        const response = await fetch(`${API_BASE_URL}/findById/${id}`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        if (!response.ok) {
            throw new Error('Failed to fetch income');
        }
        return response.json();
    },

    async update(income: Income): Promise<Income> {
        const userId = await this.getCurrentUserId();
        if (income.userId !== userId) {
            throw new Error('You can only update your own incomes');
        }

        const response = await fetch(`${API_BASE_URL}/update`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify(income)
        });
        if (!response.ok) {
            throw new Error('Failed to update income');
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
            throw new Error('Failed to delete income');
        }
    },
    async findByDateRange(startDate: string, endDate: string): Promise<Income[]> {
        const response = await fetch(`${API_BASE_URL}/findByDateBetweenAndUserId?startDate=${startDate}&endDate=${endDate}`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        if (!response.ok) {
            throw new Error('Failed to fetch incomes by date range');
        }
        return response.json();
    },

    async findByDateAfter(startDate: string): Promise<Income[]> {
        const response = await fetch(`${API_BASE_URL}/findByDateAfterAndUserId?startDate=${startDate}`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        if (!response.ok) {
            throw new Error('Failed to fetch incomes after date');
        }
        return response.json();
    },

    async findByDateBefore(endDate: string): Promise<Income[]> {
        const response = await fetch(`${API_BASE_URL}/findByDateBeforeAndUserId?endDate=${endDate}`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        if (!response.ok) {
            throw new Error('Failed to fetch incomes before date');
        }
        return response.json();
    }
};