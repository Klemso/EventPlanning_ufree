import connectToDatabase from '@db/postgres-connection';
import { clearRefreshTokenCookie, getRefreshTokenFromCookie, setRefreshTokenCookie } from '@helpers/cookies';
import { IAccessTokenPayload, generateTokenPair, verifyAccessToken, verifyRefreshToken } from '@helpers/jwt';
import { User } from '@models/user';
import { NextFunction, Request, Response } from 'express';

/**
 * Middleware d'authentification avec refresh automatique
 * Si l'access token est expiré, tente automatiquement de le rafraîchir
 * et relance le middleware d'authentification
 */
export const authenticateWithAutoRefresh = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        // Première tentative : vérifier l'access token
        const authResult = tryAuthenticate(req);
        
        if (authResult.success) {
            // Token valide, on continue
            req.user = authResult.user;
            next();
            return;
        }

        // Access token invalide/expiré, tentative de refresh automatique
        console.log('🔄 Access token expiré, tentative de refresh automatique...');
        
        const refreshResult = await attemptAutoRefresh(req, res);
        
        if (refreshResult.success) {
            // Refresh réussi, on ajoute l'utilisateur et on continue
            req.user = refreshResult.user;
            
            // Ajouter le nouveau token dans la réponse pour que le client le stocke
            if (refreshResult.newAccessToken) {
                res.setHeader('X-New-Access-Token', refreshResult.newAccessToken);
            }
            
            console.log('✅ Refresh automatique réussi pour l\'utilisateur:', refreshResult.user?.email);
            next();
            return;
        }

        // Refresh échoué, authentification impossible
        console.log('❌ Refresh automatique échoué');
        res.status(401).json({ 
            message: 'Authentication failed. Please login again.',
            requiresLogin: true
        });
        return;

    } catch (error: any) {
        console.error('❌ Erreur dans le middleware auto-refresh:', error);
        res.status(500).json({ 
            message: 'Internal server error during authentication' 
        });
        return;
    }
};

/**
 * Tente de vérifier l'access token
 */
function tryAuthenticate(req: Request): { success: boolean; user?: { userId: string; email: string } } {
    try {
        const authHeader = req.headers.authorization;
        
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return { success: false };
        }

        const token = authHeader.split(' ')[1];
        if (!token) {
            return { success: false };
        }

        const decoded: IAccessTokenPayload = verifyAccessToken(token);
        
        return {
            success: true,
            user: {
                userId: decoded.userId,
                email: decoded.email
            }
        };

    } catch (error) {
        // Token invalide ou expiré
        return { success: false };
    }
}

/**
 * Tente de rafraîchir automatiquement les tokens
 */
async function attemptAutoRefresh(req: Request, res: Response): Promise<{ 
    success: boolean; 
    user?: { userId: string; email: string }; 
    newAccessToken?: string 
}> {
    try {
        const db = await connectToDatabase();
        
        // Récupérer le refresh token depuis les cookies
        const refreshToken = getRefreshTokenFromCookie(req);
        
        if (!refreshToken) {
            return { success: false };
        }

        // Vérifier et décoder le refresh token
        let decoded;
        try {
            decoded = verifyRefreshToken(refreshToken);
        } catch (error) {
            clearRefreshTokenCookie(res);
            return { success: false };
        }

        // Récupérer l'utilisateur depuis la base de données (avec refreshToken pour l'auth)
        const user = await User.findByIdOrEmailForAuth(db, decoded.userId);
        
        if (!user) {
            clearRefreshTokenCookie(res);
            return { success: false };
        }

        // Vérifier que le refresh token correspond à celui stocké en DB
        const isValidRefreshToken = await user.verifyRefreshToken(refreshToken);
        
        if (!isValidRefreshToken) {
            clearRefreshTokenCookie(res);
            return { success: false };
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
            user: {
                userId: user.id!,
                email: user.email
            },
            newAccessToken: tokens.accessToken
        };

    } catch (error) {
        console.error('Erreur lors du refresh automatique:', error);
        return { success: false };
    }
}

/**
 * Version simplifiée du middleware d'auth pour les routes qui ne nécessitent pas d'auto-refresh
 * (utilisé pour les routes publiques ou quand on veut une auth stricte sans retry)
 */
export const authenticateTokenStrict = (req: Request, res: Response, next: NextFunction): void => {
    try {
        const authResult = tryAuthenticate(req);
        
        if (authResult.success) {
            req.user = authResult.user;
            next();
            return;
        }

        res.status(401).json({ 
            message: 'Valid access token required' 
        });
        return;

    } catch (error: any) {
        res.status(401).json({ 
            message: error.message || 'Invalid or expired token' 
        });
        return;
    }
};
