import connectToDatabase from '@db/postgres-connection';
import {
    clearRefreshTokenCookie,
    getRefreshTokenFromCookie,
    setRefreshTokenCookie
} from '@helpers/cookies';
import { generateTokenPair, verifyRefreshToken } from '@helpers/jwt';
import { User } from '@models/user';
import { Request, Response } from 'express';

/**
 * Route POST pour rafraîchir l'access token
 * Utilise le refresh token stocké dans les cookies
 */
export const refreshToken = async (req: Request, res: Response): Promise<void> => {
    try {
        const db = await connectToDatabase();
        
        // Récupérer le refresh token depuis les cookies
        const refreshToken = getRefreshTokenFromCookie(req);
        
        if (!refreshToken) {
            res.status(401).json({ 
                message: 'Refresh token not found. Please login again.' 
            });
            return;
        }

        // Vérifier et décoder le refresh token
        let decoded;
        try {
            decoded = verifyRefreshToken(refreshToken);
        } catch (error) {
            clearRefreshTokenCookie(res);
            res.status(401).json({ 
                message: 'Invalid or expired refresh token. Please login again.' 
            });
            return;
        }

        // Récupérer l'utilisateur depuis la base de données (avec refreshToken pour l'auth)
        const user = await User.findByIdOrEmailForAuth(db, decoded.userId);
        
        if (!user) {
            clearRefreshTokenCookie(res);
            res.status(401).json({ 
                message: 'User not found. Please login again.' 
            });
            return;
        }

        // Vérifier que le refresh token correspond à celui stocké en DB
        const isValidRefreshToken = await user.verifyRefreshToken(refreshToken);
        
        if (!isValidRefreshToken) {
            clearRefreshTokenCookie(res);
            res.status(401).json({ 
                message: 'Invalid refresh token. Please login again.' 
            });
            return;
        }

        // Générer de nouveaux tokens
        const tokens = generateTokenPair(user.id!, user.email);
        
        // Hasher et stocker le nouveau refresh token en DB
        await user.setRefreshToken(tokens.refreshToken);
        await User.updateById(db, user.id!, { refreshToken: user.refreshToken });

        // Mettre à jour le cookie avec le nouveau refresh token
        setRefreshTokenCookie(res, tokens.refreshToken);

        // Retourner le nouvel access token
        res.status(200).json({
            message: 'Tokens refreshed successfully',
            accessToken: tokens.accessToken,
            user: {
                id: user.id,
                email: user.email,
                username: user.username,
                name: user.name
            }
        });

    } catch (error: any) {
        console.error('Refresh token error:', error);
        res.status(500).json({ 
            message: 'Internal server error during token refresh' 
        });
    }
};
