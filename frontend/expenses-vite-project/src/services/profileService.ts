// `expenses-vite-project/src/services/profileService.ts`
const API_BASE_URL = 'http://localhost:8080/api/profile';

export const profileService = {
    async updateUsername(newUsername: string): Promise<void> {
        const response = await fetch(`${API_BASE_URL}/updateUsername?newUsername=${encodeURIComponent(newUsername)}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`,
            },
        });
        if (!response.ok) {
            throw new Error('Failed to update username');
        }
    },

    async updateEmail(newEmail: string): Promise<void> {
        const response = await fetch(`${API_BASE_URL}/updateEmail?newEmail=${encodeURIComponent(newEmail)}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`,
            },
        });
        if (!response.ok) {
            throw new Error('Failed to update email');
        }
    },

    async updatePassword(newPassword: string): Promise<void> {
        const response = await fetch(`${API_BASE_URL}/updatePassword?newPassword=${encodeURIComponent(newPassword)}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`,
            },
        });
        if (!response.ok) {
            throw new Error('Failed to update password');
        }
    },
};