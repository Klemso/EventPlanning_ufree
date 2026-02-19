import connectToDatabase from '@db/postgres-connection';
import { clearRefreshTokenCookie, getRefreshTokenFromCookie, setRefreshTokenCookie } from '@helpers/cookies';
import { generateTokenPair, verifyRefreshToken } from '@helpers/jwt';
import { User } from '@models/user';
import { NextFunction, Request, RequestHandler, Response } from 'express';

/**
 * Wrapper middleware qui ajoute l'auto-refresh à n'importe quel middleware d'auth
 * 
 * Usage: ...withAutoRefresh(...withAuth(routeHandler))
 * 
 * Flow :
 * 1. Exécute le middleware d'auth encapsulé (withAuth)
 * 2. Si retourne 401, tente un refresh automatique  
 * 3. Si refresh réussit, met à jour l'Authorization header et relance le middleware
 * 4. Sinon, retourne 401 définitif
 */
export const withAutoRefresh = (...middlewares: RequestHandler[]) => {
    return [
        async (req: Request, res: Response, next: NextFunction) => {
            // Fonction pour exécuter la chaîne de middlewares
            const executeMiddlewares = (middlewareIndex: number = 0): Promise<boolean> => {
                return new Promise((resolve) => {
                    if (middlewareIndex >= middlewares.length) {
                        // Tous les middlewares ont été exécutés avec succès
                        resolve(true);
                        return;
                    }

                    const currentMiddleware = middlewares[middlewareIndex];
                    
                    // Capturer les méthodes originales pour détecter les 401
                    const originalStatus = res.status.bind(res);
                    const originalJson = res.json.bind(res);
                    
                    let hasResponded = false;
                    let statusCode: number | undefined;
                    
                    // Override temporaire pour capturer les réponses 401
                    res.status = function(code: number) {
                        statusCode = code;
                        return originalStatus(code);
                    };
                    
                    res.json = function(body: any) {
                        hasResponded = true;
                        
                        // Si c'est un 401, on indique l'échec pour tenter le refresh
                        if (statusCode === 401) {
                            // Restaurer les méthodes avant de résoudre
                            res.status = originalStatus;
                            res.json = originalJson;
                            resolve(false);
                            return res;
                        }
                        
                        // Sinon, comportement normal et succès
                        res.status = originalStatus;
                        res.json = originalJson;
                        resolve(true);
                        return originalJson(body);
                    };
                    
                    // Exécuter le middleware actuel
                    currentMiddleware(req, res, (error?: any) => {
                        // Restaurer les méthodes
                        res.status = originalStatus;
                        res.json = originalJson;
                        
                        if (error) {
                            resolve(false);
                            return;
                        }
                        
                        if (!hasResponded) {
                            // Le middleware a appelé next(), continuer avec le suivant
                            executeMiddlewares(middlewareIndex + 1).then(resolve);
                        }
                        // Si hasResponded est true, la résolution a déjà été faite dans res.json
                    });
                });
            };

            // Première tentative d'exécution des middlewares
            const firstAttemptSuccess = await executeMiddlewares();
            
            if (firstAttemptSuccess) {
                // Tout s'est bien passé, continuer
                next();
                return;
            }
            
            // Échec (401), tenter le refresh automatique
            
            try {
                const refreshResult = await attemptTokenRefresh(req, res);
                
                if (!refreshResult.success) {
                    // Refresh échoué, retourner 401 définitif
                    res.status(401).json({ 
                        message: 'Authentication required. Please login again.',
                        autoRefreshFailed: true
                    });
                    return;
                }
                
                // Refresh réussi, mettre à jour l'Authorization header
                req.headers.authorization = `Bearer ${refreshResult.newAccessToken}`;
                
                // Deuxième tentative avec le nouveau token
                const secondAttemptSuccess = await executeMiddlewares();
                
                if (secondAttemptSuccess) {
                    // Ajouter le nouveau token dans la réponse pour info
                    if (refreshResult.newAccessToken) {
                        res.setHeader('X-New-Access-Token', refreshResult.newAccessToken);
                    }
                    next();
                } else {
                    // Même avec le nouveau token, ça ne passe pas
                    res.status(401).json({ 
                        message: 'Authentication failed even after token refresh.',
                        autoRefreshFailed: true
                    });
                }
                
            } catch (error) {
                console.error('Erreur lors du refresh automatique:', error);
                res.status(500).json({ 
                    message: 'Internal server error during token refresh' 
                });
            }
        }
    ];
};

/**
 * Tente de rafraîchir le token automatiquement
 */
async function attemptTokenRefresh(req: Request, res: Response): Promise<{
    success: boolean;
    newAccessToken?: string;
    error?: string;
}> {
    try {
        const db = await connectToDatabase();
        
        // Récupérer le refresh token depuis les cookies
        const refreshToken = getRefreshTokenFromCookie(req);
        
        if (!refreshToken) {
            return { success: false, error: 'No refresh token found' };
        }

        // Vérifier et décoder le refresh token
        let decoded;
        try {
            decoded = verifyRefreshToken(refreshToken);
        } catch (error) {
            clearRefreshTokenCookie(res);
            return { success: false, error: 'Invalid refresh token' };
        }

        // Récupérer l'utilisateur depuis la base de données (avec refreshToken pour l'auth)
        const user = await User.findByIdOrEmailForAuth(db, decoded.userId);
        
        if (!user) {
            clearRefreshTokenCookie(res);
            return { success: false, error: 'User not found' };
        }

        // Vérifier que le refresh token correspond à celui stocké en DB
        const isValidRefreshToken = await user.verifyRefreshToken(refreshToken);
        
        if (!isValidRefreshToken) {
            clearRefreshTokenCookie(res);
            return { success: false, error: 'Invalid refresh token in database' };
        }

        // Générer de nouveaux tokens
        const tokens = generateTokenPair(user.id!, user.email);
        
        // Hasher et stocker le nouveau refresh token en DB
        await user.setRefreshToken(tokens.refreshToken);
        await User.updateById(db, user.id!, { refreshToken: user.refreshToken });

        // Mettre à jour le cookie avec le nouveau refresh token
        setRefreshTokenCookie(res, tokens.refreshToken);

        return { 
            success: true, 
            newAccessToken: tokens.accessToken 
        };

    } catch (error: any) {
        console.error('Token refresh error:', error);
        return { success: false, error: error.message };
    }
}
