// `expenses-vite-project/src/services/userService.ts`
import { User } from '../models/user';

const API_BASE_URL = 'http://localhost:8080/api/users';

export const userService = {
    async isAdmin(): Promise<boolean> {
        const response = await fetch(`${API_BASE_URL}/isAdmin`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`,
            },
        });
        if (!response.ok) {
            throw new Error('Failed to check admin status');
        }
        return response.json();
    },

    async getAllUsers(): Promise<User[]> {
        const response = await fetch(`${API_BASE_URL}/getAll`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`,
            },
        });
        if (!response.ok) {
            throw new Error('Failed to fetch users');
        }
        const data = await response.json(); // Parse the JSON data
        console.log("fetched data:\n", JSON.stringify(data, null, 2)); // Log the parsed data
        return data;
    },

    async createUser(user: Omit<User, 'id'>): Promise<User> {
        const response = await fetch(`${API_BASE_URL}/create`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`,
            },
            body: JSON.stringify(user),
        });
        if (!response.ok) {
            throw new Error('Failed to create user');
        }
        return response.json();
    },

    async updateUser(user: User): Promise<User> {
        // @ts-ignore
        // const {id, username, email, password, role} = user;
        // const stringifiedUser = JSON.stringify(user);

        const response = await fetch(`${API_BASE_URL}/update`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`,
            },
            body: JSON.stringify(user),

            // body: JSON.stringify({id, username, email, password, role}),
        });
        if (!response.ok) {
            throw new Error('Failed to update user');
        }
        return response.json();
    },

    async deleteUser(id: string): Promise<void> {
        const response = await fetch(`${API_BASE_URL}/delete/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`,
            },
        });
        if (!response.ok) {
            throw new Error('Failed to delete user');
        }
    },

    // async getCurrentUser(): Promise<User> {
    //     const response = await fetch(`${API_BASE_URL}/current`, {
    //         headers: {
    //             'Authorization': `Bearer ${localStorage.getItem('token')}`,
    //         },
    //     });
    //     if (!response.ok) {
    //         throw new Error('Failed to fetch authenticated user');
    //     }
    //     return response.json();
    // }
};