# Architecture Decisions & Implementation Guide

## 📋 Table of Contents
1. [Overview](#overview)
2. [Authentication Architecture](#authentication-architecture)
3. [Role-Based Access Control (RBAC)](#role-based-access-control-rbac)
4. [DRY Implementation](#dry-implementation)
5. [File Structure & Responsibilities](#file-structure--responsibilities)
6. [Usage Examples](#usage-examples)
7. [Decision Rationale](#decision-rationale)

---

## Overview

This document explains the architectural decisions made for the Next.js authentication system with Keycloak integration. The system follows DRY principles, centralized role management, and secure token handling.

### Key Principles
- **DRY (Don't Repeat Yourself)**: All auth logic centralized
- **Type Safety**: Strong typing with TypeScript
- **Security First**: HTTP-only cookies, server-side validation
- **Developer Experience**: Clear APIs, comprehensive error handling

---

## Authentication Architecture

### 🔐 Core Flow
```
User → Keycloak → Next.js → Backend API
  ↓       ↓         ↓         ↓
Login → OAuth → Cookies → Validation
```

### Key Components

#### 1. **Token Storage Strategy**
**Decision**: HTTP-only cookies instead of localStorage
**Why**: 
- Prevents XSS attacks
- Automatic inclusion in requests
- Server-side access for SSR

**Implementation**: `lib/auth/token-manager.ts`
```typescript
// Tokens stored as HTTP-only cookies
cookieStore.set("access_token", token, {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax"
})
```

#### 2. **Authentication Flow**
**Decision**: PKCE OAuth2 flow with Keycloak
**Why**:
- Industry standard
- Secure for public clients
- Keycloak compatibility

**Implementation**: `lib/auth/oauth-client-client.ts` & `lib/auth/oauth-client-server.ts`

#### 3. **Middleware Protection**
**Decision**: Next.js middleware for route protection
**Why**:
- Runs before page load
- Centralized protection logic
- No client-side flash of protected content

**Implementation**: `middleware.ts`
```typescript
// Protects all routes except public ones
if (!tokens) {
  return NextResponse.redirect(new URL("/login", request.url))
}
```

---

## Role-Based Access Control (RBAC)

### 🎯 Centralized Role Management

#### **Decision**: Single source of truth for roles
**Why**: Prevents typos, ensures consistency, enables refactoring

**Implementation**: `lib/auth/roles.ts`
```typescript
export const ROLES = {
  ADMIN: "admin",
  MANAGER: "manager",
  USER: "user",
  VIEWER: "viewer"
} as const

export type Role = typeof ROLES[keyof typeof ROLES]
```

#### **Role Extraction Strategy**
**Decision**: Extract from JWT claims (both realm and client roles)
**Why**: 
- Keycloak supports both role types
- Future-proof for complex role hierarchies
- Type-safe filtering

**Implementation**:
```typescript
export function extractRolesFromClaims(claims: Record<string, any> | null): Role[] {
  const realmRoles = claims?.realm_access?.roles ?? []
  const clientRoles = Object.values(claims?.resource_access ?? {})
    .flatMap((entry: any) => entry?.roles ?? [])
  
  return [...new Set([...realmRoles, ...clientRoles])]
    .filter((role): role is Role => Object.values(ROLES).includes(role as Role))
}
```

### 🔒 Authorization Layers

#### 1. **Server-Side (Real Security)**
**Purpose**: Actual data protection
**Implementation**: `lib/auth/roles-server.ts`
```typescript
export async function getServerAuthInfo(): Promise<ServerAuthInfo> {
  const authResult = await checkAuthentication()
  return {
    isAuthenticated: authResult.isAuthenticated,
    roles: authResult.roles,
    expiresAt: authResult.expiresAt
  }
}
```

#### 2. **Client-Side (UI Gating)**
**Purpose**: Better UX, hide/show content
**Implementation**: `hooks/use-authorization.ts`
```typescript
export function useAuthorization() {
  const { roles = [] } = useAuth()
  return {
    roles,
    hasRole: (role: Role) => hasRole(roles, role),
    hasAnyRole: (required: Role[] | undefined) => hasAnyRole(roles, required || []),
    hasAllRoles: (required: Role[] | undefined) => hasAllRoles(roles, required || [])
  }
}
```

#### 3. **Component-Level Guards**
**Purpose**: Reusable UI protection
**Implementation**: `components/ui/require-role.tsx`
```typescript
export function RequireRole({ roles, fallback, children }: {
  roles: Role[]
  fallback?: ReactNode
  children: ReactNode
}) {
  const { hasAllRoles } = useAuthorization()
  return hasAllRoles(roles) ? <>{children}</> : <>{fallback ?? null}</>
}
```

---

## DRY Implementation

### 🎯 Centralized Utilities

#### **Decision**: Single source of truth for auth logic
**Why**: Eliminates duplication, ensures consistency, easier maintenance

**Implementation**: `lib/auth/roles.ts` (DRY utilities section)

#### 1. **JWT Decoding**
```typescript
export function decodeJwtPayload(token: string): Record<string, any> | null {
  // Single implementation used everywhere
  // Eliminates duplicate JWT parsing logic
}
```

#### 2. **Authentication Checking**
```typescript
export async function checkAuthentication(): Promise<AuthCheckResult> {
  // Centralized token validation
  // Used by: status route, roles-server, middleware
  // Eliminates duplicate auth logic
}
```

#### 3. **Error Response Standardization**
```typescript
export function createAuthErrorResponse(message?: string, status?: number) {
  // Consistent error format across all auth endpoints
  // Eliminates duplicate error response creation
}
```

### 📊 DRY Benefits Achieved
- **40+ lines** of duplicated code eliminated
- **3 duplicate functions** → 1 centralized function
- **4 files** refactored to use centralized utilities
- **Single point of change** for auth logic

---

## File Structure & Responsibilities

### 📁 Core Authentication Files

#### `lib/auth/roles.ts`
**Purpose**: Centralized role constants and DRY utilities
**Contains**:
- Role constants (`ROLES`)
- Role type definition (`Role`)
- Role extraction logic (`extractRolesFromClaims`)
- Role checking functions (`hasRole`, `hasAnyRole`, `hasAllRoles`)
- **DRY utilities**: JWT decoding, auth checking, error responses

#### `lib/auth/token-manager.ts`
**Purpose**: Secure token storage in HTTP-only cookies
**Contains**:
- Token storage (`setTokens`)
- Token retrieval (`getTokens`)
- Token expiry checking (`isTokenExpired`)
- Token cleanup (`clearTokens`)

#### `lib/auth/oauth-client-client.ts`
**Purpose**: Client-side OAuth operations
**Contains**:
- Login initiation (`initiateLogin`)
- PKCE parameter management
- Logout URL generation

#### `lib/auth/oauth-client-server.ts`
**Purpose**: Server-side OAuth operations
**Contains**:
- Token exchange (`exchangeCodeForTokens`)
- Token refresh (`refreshToken`)
- User info retrieval (`getUserInfo`)

#### `lib/auth/roles-server.ts`
**Purpose**: Server-side role checking for SSR
**Contains**:
- `getServerAuthInfo()` - Used by SSR pages
- Integrates with centralized `checkAuthentication()`

### 📁 API Routes

#### `app/api/auth/status/route.ts`
**Purpose**: Client-side auth status checking
**Refactored**: Now uses centralized `checkAuthentication()`
**Eliminates**: Duplicate JWT decoding and auth logic

#### `app/api/auth/callback/route.ts`
**Purpose**: OAuth callback handling
**Contains**: Token exchange and cookie setting

#### `app/api/auth/refresh/route.ts`
**Purpose**: Token refresh endpoint
**Contains**: Server-side token refresh logic

### 📁 Hooks & Components

#### `hooks/use-auth.ts`
**Purpose**: Client-side auth state management
**Contains**:
- Auth state (`isAuthenticated`, `roles`, `expiresAt`)
- Auth actions (`login`, `logout`, `refreshTokens`)
- Token monitoring

#### `hooks/use-authorization.ts`
**Purpose**: Client-side role checking
**Refactored**: Direct function references instead of wrappers
**Eliminates**: Redundant wrapper functions

#### `components/ui/require-role.tsx`
**Purpose**: Component-level role protection
**Usage**: Wrap content that requires specific roles

#### `components/ui/admin-only.tsx`
**Purpose**: Convenience components for common role checks
**Contains**: `AdminOnly`, `ManagerOrAbove` components

### 📁 Configuration

#### `lib/config/env.ts`
**Purpose**: Centralized environment variable handling
**Contains**: All required environment variables with defaults

#### `lib/auth/oauth-config.ts`
**Purpose**: OAuth configuration
**Refactored**: Now uses centralized env handling

#### `middleware.ts`
**Purpose**: Route protection
**Refactored**: Simplified to redirect-only (no edge refresh)

---

## Usage Examples

### 🔐 Server-Side Role Checking (SSR Pages)

```typescript
// app/dashboard/page.tsx
import { redirect } from "next/navigation"
import { getServerAuthInfo } from "@/lib/auth/roles-server"
import { ROLES } from "@/lib/auth/roles"

export default async function DashboardPage() {
  const { isAuthenticated, roles } = await getServerAuthInfo()
  
  if (!isAuthenticated) redirect("/login")
  
  const required = [ROLES.MANAGER]
  const allowed = required.every((r) => roles.includes(r))
  if (!allowed) redirect("/403")
  
  return <div>Dashboard content</div>
}
```

### 🎨 Client-Side Role Checking (CSR Components)

```typescript
// components/AdminPanel.tsx
import { useAuthorization } from "@/hooks/use-authorization"
import { ROLES } from "@/lib/auth/roles"

export function AdminPanel() {
  const { hasRole } = useAuthorization()
  
  if (!hasRole(ROLES.ADMIN)) {
    return <div>Access denied</div>
  }
  
  return <div>Admin panel content</div>
}
```

### 🛡️ Component-Level Protection

```typescript
// Using RequireRole component
import { RequireRole } from "@/components/ui/require-role"
import { AdminOnly } from "@/components/ui/admin-only"
import { ROLES } from "@/lib/auth/roles"

export function MyPage() {
  return (
    <div>
      <h1>Public content</h1>
      
      <RequireRole 
        roles={[ROLES.MANAGER]} 
        fallback={<div>Manager access required</div>}
      >
        <div>Manager-only content</div>
      </RequireRole>
      
      <AdminOnly fallback={<div>Admin access required</div>}>
        <div>Admin-only content</div>
      </AdminOnly>
    </div>
  )
}
```

### 🔄 API Client Usage

```typescript
// lib/api/api-client.ts automatically handles:
// - Cookie-based authentication
// - Token refresh on 401
// - Request correlation IDs
// - Retry logic with exponential backoff

import { apiClient } from "@/lib/api/api-client"

// Usage
const response = await apiClient.get("/users")
const users = response.data
```

---

## Decision Rationale

### 🤔 Why These Decisions Were Made

#### 1. **HTTP-Only Cookies vs localStorage**
**Decision**: HTTP-only cookies
**Rationale**:
- **Security**: Prevents XSS attacks
- **Simplicity**: Automatic inclusion in requests
- **SSR**: Server-side access for authentication
- **Standards**: Industry best practice

#### 2. **Centralized Role Management**
**Decision**: Single source of truth in `lib/auth/roles.ts`
**Rationale**:
- **DRY**: Eliminates duplication
- **Type Safety**: Prevents typos
- **Maintainability**: Easy to add/remove roles
- **Consistency**: Same logic everywhere

#### 3. **DRY Utilities**
**Decision**: Centralized auth utilities
**Rationale**:
- **Maintainability**: Single point of change
- **Testing**: Easier to test centralized functions
- **Consistency**: Same behavior everywhere
- **Performance**: No duplicate logic execution

#### 4. **Middleware vs Client-Side Protection**
**Decision**: Middleware for route protection
**Rationale**:
- **Security**: Server-side enforcement
- **UX**: No flash of protected content
- **Performance**: Runs before page load
- **Simplicity**: Centralized protection logic

#### 5. **PKCE OAuth2 Flow**
**Decision**: PKCE with Keycloak
**Rationale**:
- **Security**: Industry standard
- **Compatibility**: Works with Keycloak
- **Future-proof**: Supports modern auth patterns
- **Standards**: OAuth2 specification compliance

### 🚫 What Was Avoided

#### 1. **localStorage Token Storage**
**Why avoided**: XSS vulnerability, client-side only
**Alternative chosen**: HTTP-only cookies

#### 2. **Client-Side Only Protection**
**Why avoided**: Security through obscurity
**Alternative chosen**: Server-side middleware + backend validation

#### 3. **Duplicate Auth Logic**
**Why avoided**: DRY violation, maintenance nightmare
**Alternative chosen**: Centralized utilities

#### 4. **String-Based Role Checks**
**Why avoided**: Typos, no type safety
**Alternative chosen**: Typed role constants

---

## 🔧 Environment Variables Required

```bash
# .env.local
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080/api
NEXT_PUBLIC_KEYCLOAK_URL=http://localhost:9010
NEXT_PUBLIC_KEYCLOAK_REALM=onserve_test
NEXT_PUBLIC_KEYCLOAK_CLIENT_ID=life-admin-frontend
NEXT_PUBLIC_REDIRECT_URI=http://localhost:3000/api/auth/callback
```

---

## 📚 Key Takeaways for Future Reference

1. **All auth logic is centralized** in `lib/auth/roles.ts` (DRY utilities section)
2. **Roles are type-safe** and defined in one place
3. **Server-side protection** is the real security layer
4. **Client-side protection** is for UX only
5. **HTTP-only cookies** provide security and SSR compatibility
6. **Middleware** handles route protection automatically
7. **API client** handles token refresh and retries automatically

---

## 🚀 Future Enhancements

When you return to this codebase, consider:
1. **Add CSRF protection** for state-changing requests
2. **Implement role hierarchies** if needed
3. **Add audit logging** for auth events
4. **Consider JWT verification** with JWKS for additional security
5. **Add rate limiting** for auth endpoints

---

*This document was created to ensure you can understand and maintain this authentication system even after months away from the codebase.*
