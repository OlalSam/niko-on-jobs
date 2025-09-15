export interface AppEnv {
  NEXT_PUBLIC_API_BASE_URL: string
  NEXT_PUBLIC_KEYCLOAK_URL: string
  NEXT_PUBLIC_KEYCLOAK_REALM: string
  NEXT_PUBLIC_KEYCLOAK_CLIENT_ID: string
  NEXT_PUBLIC_REDIRECT_URI: string
}

function readEnv(): AppEnv {
  return {
    NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080/api",
    NEXT_PUBLIC_KEYCLOAK_URL: process.env.NEXT_PUBLIC_KEYCLOAK_URL || "http://localhost:9010",
    NEXT_PUBLIC_KEYCLOAK_REALM: process.env.NEXT_PUBLIC_KEYCLOAK_REALM || "onserve_test",
    NEXT_PUBLIC_KEYCLOAK_CLIENT_ID: process.env.NEXT_PUBLIC_KEYCLOAK_CLIENT_ID || "life-admin-frontend",
    NEXT_PUBLIC_REDIRECT_URI: process.env.NEXT_PUBLIC_REDIRECT_URI || "http://localhost:3000/api/auth/callback",
  }
}

export const env: AppEnv = readEnv()


