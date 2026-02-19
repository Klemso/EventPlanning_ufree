import { authenticateToken, optionalAuthentication } from '@middleware/auth';
import { withAutoRefresh } from '@middleware/refresh-wrapper';
import { AuthenticatedRequest } from '@models/api-events';
import { NextFunction, Request, Response } from 'express';

// Type pour les middlewares
type Middleware = (req: Request, res: Response, next: NextFunction) => void;

// Type pour les handlers de route
type RouteHandler = (req: Request, res: Response) => Promise<void> | void;

// Type pour les handlers de route authentifiées
type AuthenticatedRouteHandler = (req: AuthenticatedRequest, res: Response) => Promise<void> | void;

/**
 * Wrapper pour appliquer l'authentification à une route
 */
export const withAuth = (handler: RouteHandler): (Middleware | RouteHandler)[] => {
    return [
        authenticateToken,  // Middleware d'auth en premier
        handler            // Puis votre handler
    ];
};

/**
 * Wrapper pour appliquer l'authentification avec auto-refresh automatique
 * Si l'access token expire, tente automatiquement de le rafraîchir et relance la route
 * 
 * Usage: ...withRefreshAuth(handler)
 * Équivaut à: ...withAutoRefresh(...withAuth(handler))
 */
export const withRefreshAuth = (handler: AuthenticatedRouteHandler) => {
    return withAutoRefresh(...withAuth(handler as RouteHandler));
};

/**
 * Wrapper pour appliquer l'authentification optionnelle
 */
export const withOptionalAuth = (handler: RouteHandler): (Middleware | RouteHandler)[] => {
    return [
        optionalAuthentication,
        handler
    ];
};

/**
 * Wrapper pour routes publiques (pas d'auth)
 */
export const withoutAuth = (handler: RouteHandler): RouteHandler[] => {
    return [handler];
};
