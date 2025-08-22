// Authentication and API utilities
class ApiClient {
    constructor() {
        this.baseUrl = '';
    }

    async checkAuth() {
        try {
            const response = await fetch('/api/auth/user');
            if (response.ok) {
                return await response.json();
            }
            return null;
        } catch (error) {
            console.error('Auth check failed:', error);
            return null;
        }
    }

    async get(endpoint) {
        try {
            const response = await fetch(endpoint);
            if (response.status === 401) {
                this.redirectToLogin();
                return null;
            }
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('GET request failed:', error);
            throw error;
        }
    }

    async post(endpoint, data) {
        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
            });
            
            if (response.status === 401) {
                this.redirectToLogin();
                return null;
            }
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('POST request failed:', error);
            throw error;
        }
    }

    async delete(endpoint) {
        try {
            const response = await fetch(endpoint, {
                method: 'DELETE',
            });
            
            if (response.status === 401) {
                this.redirectToLogin();
                return null;
            }
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('DELETE request failed:', error);
            throw error;
        }
    }

    redirectToLogin() {
        setTimeout(() => {
            window.location.href = "/api/login";
        }, 1000);
    }
}

const apiClient = new ApiClient();