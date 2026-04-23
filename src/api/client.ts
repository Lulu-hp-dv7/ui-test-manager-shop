import axios, {
    type AxiosInstance,
    type InternalAxiosRequestConfig,
    type AxiosResponse,
    type AxiosError,
} from "axios";
import type {LoginResponse} from "../types";

// URL de base de l'API Spring Boot
const BASE_URL = (import.meta.env.VITE_API_URL ?? "http://localhost:8080") + "/api/v1";

// Clés de stockage localStorage
let _accessToken: string | null = null;

// ── Helpers de stockage ───────────────────────────────────────────────────────
export const tokenStore = {
    getAccess: () => _accessToken,
    setAccess: (t: string) => {
        _accessToken = t;
    },
    clearAccess: () => {
        _accessToken = null;
    },
};

// ── Création de l'instance Axios ──────────────────────────────────────────────
const api: AxiosInstance = axios.create({
    baseURL: BASE_URL,
    headers: {"Content-Type": "application/json"},
    timeout: 10_000, // 10 secondes max par requête
    /**
     * withCredentials: true — OBLIGATOIRE pour envoyer les cookies cross-origin.
     * Sans ce flag, le navigateur n'envoie pas le cookie refresh_token
     * sur les requêtes vers localhost:8080 depuis localhost:5173.
     */
    withCredentials: true
});

// ── Intercepteur REQUEST : injecte le JWT dans chaque requête ─────────────────
api.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        const token = tokenStore.getAccess();
        if (token) {
            // Ajoute "Authorization: Bearer <token>" à chaque requête
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// ── Intercepteur RESPONSE : refresh automatique si 401 ───────────────────────
// Évite de forcer l'utilisateur à se reconnecter quand l'access token expire.
let isRefreshing = false; // flag pour éviter plusieurs refresh simultanés
let failedQueue: { resolve: (v: string) => void; reject: (e: unknown) => void }[] = [];

const processQueue = (error: unknown, token: string | null) => {
    failedQueue.forEach((p) => (token ? p.resolve(token) : p.reject(error)));
    failedQueue = [];
};

api.interceptors.response.use(
    // Réponse OK → on laisse passer
    (response: AxiosResponse) => response,

    async (error: AxiosError) => {
        const originalRequest = error.config as InternalAxiosRequestConfig & {
            _retry?: boolean;
        };

        // 429 Too Many Requests → événement global (LoginPage l'écoute)
        if (error.response?.status === 429) {
            window.dispatchEvent(new CustomEvent("api:ratelimit", {
                detail: "Trop de tentatives. Veuillez patienter avant de réessayer.",
            }));
            return Promise.reject(error);
        }

        // Si 401 et qu'on n'a pas encore tenté le refresh
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true; // marque pour ne pas boucler indéfiniment

            if (isRefreshing) {
                // Un refresh est déjà en cours → mettre en file d'attente
                return new Promise((resolve, reject) => {
                    failedQueue.push({
                        resolve: (token) => {
                            originalRequest.headers.Authorization = `Bearer ${token}`;
                            resolve(api(originalRequest));
                        },
                        reject,
                    });
                });
            }

            isRefreshing = true;

            try {

                /**
                 * POST /auth/refresh — PAS de body refresh token.
                 * Le navigateur envoie le cookie HttpOnly automatiquement
                 * grâce à withCredentials: true.
                 */
                const {data} = await axios.post<LoginResponse>(
                    `${BASE_URL}/auth/refresh`,
                    {},
                    {withCredentials: true}
                );

                // Stocker le nouveau accessToken
                tokenStore.setAccess(data.accessToken);
                processQueue(null, data.accessToken);
                originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
                // Relancer la requête originale avec le nouveau token
                return api(originalRequest);
            } catch (refreshError) {
                // Refresh échoué → déconnecter l'utilisateur
                processQueue(refreshError, null);
                tokenStore.clearAccess();
                // Déclencher un événement pour que l'UI redirige vers le login
                window.dispatchEvent(new Event("auth:logout"));
                return Promise.reject(refreshError);
            } finally {
                isRefreshing = false;
            }
        }

        return Promise.reject(error);
    }
);

export default api;

// TODO: A chaque Save Le Navigateur me demande de SAVE DATA USER