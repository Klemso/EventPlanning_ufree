import { IAccessTokenPayload, verifyAccessToken } from '@helpers/jwt';
import { NextFunction, Request, Response } from 'express';
// Import pour avoir accès à l'extension de Request avec user
import '@models/api-events';

/**
 * Middleware d'authentification JWT
 * Vérifie le Bearer token dans l'header Authorization
 * Ajoute les informations de l'utilisateur dans req.user
 */
export const authenticateToken = (req: Request, res: Response, next: NextFunction): void => {
    try {
        // Récupérer le header Authorization
        const authHeader = req.headers.authorization;
        
        if (!authHeader) {
            res.status(401).json({ 
                message: 'Access token required. Please provide Authorization header.' 
            });
            return;
        }

        // Vérifier le format "Bearer <token>"
        const token = authHeader.split(' ')[1]; // Bearer TOKEN
        
        if (!authHeader.startsWith('Bearer ') || !token) {
            res.status(401).json({ 
                message: 'Invalid authorization format. Use: Bearer <token>' 
            });
            return;
        }

        // Vérifier et décoder le token
        const decoded: IAccessTokenPayload = verifyAccessToken(token);

        // Ajouter les informations utilisateur à la requête
        req.user = {
            userId: decoded.userId,
            email: decoded.email
        };

        // Passer au middleware suivant
        next();

    } catch (error: any) {
        res.status(401).json({ 
            message: error.message || 'Invalid or expired token' 
        });
        return;
    }
};

/**
 * Middleware optionnel d'authentification
 * Ajoute l'utilisateur si un token valide est fourni, sinon continue sans erreur
 */
export const optionalAuthentication = (req: Request, res: Response, next: NextFunction): void => {
    try {
        const authHeader = req.headers.authorization;
        
        if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.split(' ')[1];
            
            if (token) {
                const decoded: IAccessTokenPayload = verifyAccessToken(token);
                req.user = {
                    userId: decoded.userId,
                    email: decoded.email
                };
            }
        }
    } catch (error) {
        // Ignorer les erreurs de token pour l'auth optionnelle
        console.warn('Optional authentication failed:', error);
    }
    
    next();
};
