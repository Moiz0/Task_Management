import { parse, serialize } from "cookie";
import { User } from "@/typescript/index";

const TOKEN_KEY = "token";
const USER_KEY = "user";

export const auth = {
  setToken: (token: string): void => {
    document.cookie = serialize(TOKEN_KEY, token, {
      path: "/",
      maxAge: 60 * 60 * 24 * 1, // 1 day
    });
  },

  getToken: (): string | undefined => {
    if (typeof document === "undefined") return undefined;
    const cookies = parse(document.cookie || "");
    return cookies[TOKEN_KEY];
  },

  removeToken: (): void => {
    document.cookie = serialize(TOKEN_KEY, "", {
      path: "/",
      maxAge: -1,
    });
  },

  setUser: (user: User): void => {
    document.cookie = serialize(USER_KEY, JSON.stringify(user), {
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });
  },

  getUser: (): User | null => {
    if (typeof document === "undefined") return null;
    const cookies = parse(document.cookie || "");
    const userStr = cookies[USER_KEY];
    if (!userStr) return null;

    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  },

  removeUser: (): void => {
    document.cookie = serialize(USER_KEY, "", {
      path: "/",
      maxAge: -1,
    });
  },

  logout: (): void => {
    auth.removeToken();
    auth.removeUser();
  },

  isAuthenticated: (): boolean => {
    return !!auth.getToken();
  },
};
