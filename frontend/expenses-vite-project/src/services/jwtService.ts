// `expenses-vite-project/src/services/jwtService.ts`
const API_BASE_URL = 'http://localhost:8080/api/jwt';

export const jwtService = {
    // async validateToken(): Promise<string | null> {
    //     const response = await fetch(`${API_BASE_URL}/validate`, {
    //         headers: {
    //             'Authorization': `Bearer ${localStorage.getItem('token')}`,
    //         },
    //     });
    //     if (!response.ok) {
    //         throw new Error('Failed to validate token');
    //     }
    //     return response.json(); // Returns the username if valid
    // },

    async extractAuthenticatedUsername(): Promise<string> {
        const response = await fetch(`${API_BASE_URL}/extractUsername`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`,
            },
        });
        if (!response.ok) {
            throw new Error('Не удалось получить никнейм пользователя');
        }
        return response.text(); // Возвращаем никнейм как строку
    },

    async extractByToken(): Promise<{ username: string; email: string }> {
        const response = await fetch(`${API_BASE_URL}/extractByToken`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`,
            },
        });
        if (!response.ok) {
            throw new Error('Failed to fetch user');
        }
        return response.json(); // Предполагаем, что бэкенд возвращает { username: "...", email: "..." }
    },

    decodeJWT(token: string) {
        try {
            const base64Url = token.split('.')[1];
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            return JSON.parse(window.atob(base64));
        } catch (e) {
            return null;
        }
    },


};

