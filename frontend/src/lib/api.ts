import { auth } from "./auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface FetchOptions extends RequestInit {
  headers?: Record<string, string>;
}

export const api = {
  async fetch(endpoint: string, options: FetchOptions = {}): Promise<Response> {
    const token = auth.getToken();

    const config: FetchOptions = {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    };

    if (token) {
      config.headers!["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}${endpoint}`, config);
    return response;
  },

  async get(endpoint: string): Promise<any> {
    const response = await this.fetch(endpoint);
    return response.json();
  },

  async post(endpoint: string, data: any): Promise<any> {
    const response = await this.fetch(endpoint, {
      method: "POST",
      body: JSON.stringify(data),
    });
    return response.json();
  },

  async patch(endpoint: string, data: any): Promise<any> {
    const response = await this.fetch(endpoint, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
    return response.json();
  },

  async delete(endpoint: string): Promise<any> {
    const response = await this.fetch(endpoint, {
      method: "DELETE",
    });
    return response.json();
  },
};
