import axios from "axios";

let tokenProvider: null | (() => Promise<string | null>) = null;

export function setTokenProvider(fn: () => Promise<string | null>) {
    tokenProvider = fn;
}

export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL as string,
});

api.interceptors.request.use(async (config) => {
    if (tokenProvider) {
        const token = await tokenProvider();
        if (token) {
            config.headers = config.headers ?? {};
            (config.headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
        }
    }
    return config;
});
