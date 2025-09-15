import { env } from "@/lib/config/env"

export interface OAuthConfig {
  keycloakUrl: string
  realm: string
  clientId: string
  redirectUri: string
  scope: string
}

export const oauthConfig: OAuthConfig = {
  keycloakUrl: env.NEXT_PUBLIC_KEYCLOAK_URL,
  realm: env.NEXT_PUBLIC_KEYCLOAK_REALM,
  clientId: env.NEXT_PUBLIC_KEYCLOAK_CLIENT_ID,
  redirectUri: env.NEXT_PUBLIC_REDIRECT_URI,
  scope: "openid profile email",
}

export const endpoints = {
  authorization: `${oauthConfig.keycloakUrl}/realms/${oauthConfig.realm}/protocol/openid-connect/auth`,
  token: `${oauthConfig.keycloakUrl}/realms/${oauthConfig.realm}/protocol/openid-connect/token`,
  userInfo: `${oauthConfig.keycloakUrl}/realms/${oauthConfig.realm}/protocol/openid-connect/userinfo`,
  logout: `${oauthConfig.keycloakUrl}/realms/${oauthConfig.realm}/protocol/openid-connect/logout`,
}
