export const storage = {
    async get(key: string) {
        if (typeof window === 'undefined') return null;
        try {
            const value = localStorage.getItem(key);
            if (!value) return null;
            return { key, value };
        } catch (error) {
            console.error('Error getting from storage:', error);
            return null;
        }
    },

    async set(key: string, value: string) {
        if (typeof window === 'undefined') return null;
        try {
            localStorage.setItem(key, value);
            return { key, value };
        } catch (error) {
            console.error('Error setting to storage:', error);
            return null;
        }
    },

    async delete(key: string) {
        if (typeof window === 'undefined') return null;
        try {
            localStorage.removeItem(key);
            return { key, deleted: true };
        } catch (error) {
            console.error('Error deleting from storage:', error);
            return null;
        }
    }
};