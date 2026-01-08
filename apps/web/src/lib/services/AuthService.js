// apps/web/src/lib/services/AuthService.js
import { safeFetch } from "../safeFetch";

const API = process.env.NEXT_PUBLIC_API_BASE_URL + "/api/auth";

export const AuthService = {
  async login(payload) {
    return safeFetch(`${API}/login`, {
      method: "POST",
      body: payload,
    });
  },
};
