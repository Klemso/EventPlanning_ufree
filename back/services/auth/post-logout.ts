import connectToDatabase from '@db/postgres-connection';
import { clearRefreshTokenCookie, getUserIdFromRefreshCookie } from '@helpers/cookies';
import { User } from '@models/user';
import { Request, Response } from 'express';

/**
 * Route POST pour se déconnecter
 * Supprime le refresh token de la base de données et du cookie
 */
export const postLogout = async (req: Request, res: Response): Promise<void> => {
    try {
        const db = await connectToDatabase();
        const userId = getUserIdFromRefreshCookie(req);
        
        if (userId) {
            await User.updateById(db, userId, { refreshToken: undefined });
        }
        clearRefreshTokenCookie(res);

        res.status(200).json({
            message: 'Logout successful'
        });

    } catch (error: any) {
        console.error('Logout error:', error);
        
        // Même en cas d'erreur, on supprime le cookie
        clearRefreshTokenCookie(res);
        
        res.status(200).json({
            message: 'Logout completed'
        });
    }
};
