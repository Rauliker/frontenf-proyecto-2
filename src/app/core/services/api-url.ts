declare global {
  interface Window {
    __env?: {
      API_URL2?: string;
    };
  }
}

export const apiUrl = window.__env?.API_URL2 ?? 'http://localhost:8080/api/v1';
