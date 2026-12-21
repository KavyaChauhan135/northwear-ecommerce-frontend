export const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3000/api",
  /** Defaults to mock mode so the app runs without a backend. */
  useMockApi: (import.meta.env.VITE_USE_MOCK_API ?? "true") !== "false",
  apiTimeout: Number(import.meta.env.VITE_API_TIMEOUT ?? 10000),
} as const;
