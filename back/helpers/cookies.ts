import { verifyRefreshToken } from '@helpers/jwt';
import crypto from 'crypto';
import { Request, Response } from 'express';
import { config } from '../config';

// Configuration des cookies
const REFRESH_TOKEN_COOKIE_NAME = 'refreshToken';
const COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000; // 7 jours

const COOKIE_SECRET = config.cookies.secret;
const ALGORITHM = 'aes-256-gcm';

if (!COOKIE_SECRET) {
    throw new Error('Cookie secret must be defined in environment variables');
}

// Par pitié me posez pas de questions sur l'encryption

const encryptRefreshToken = (token: string): string => {
    try {
        const iv = crypto.randomBytes(12); 
        const key = crypto.scryptSync(COOKIE_SECRET, 'salt', 32); 
        const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
        
        let encrypted = cipher.update(token, 'utf8', 'hex');
        encrypted += cipher.final('hex');
        
        const authTag = cipher.getAuthTag();
        
        return iv.toString('hex') + ':' + authTag.toString('hex') + ':' + encrypted;
    } catch (error) {
        console.error('Encryption error:', error);
        throw new Error('Failed to encrypt refresh token');
    }
};


const decryptRefreshToken = (encryptedToken: string): string => {
    try {
        const parts = encryptedToken.split(':');
        if (parts.length !== 3) {
            throw new Error('Invalid encrypted token format');
        }
        
        const iv = Buffer.from(parts[0], 'hex');
        const authTag = Buffer.from(parts[1], 'hex');
        const encrypted = parts[2];
        
        const key = crypto.scryptSync(COOKIE_SECRET, 'salt', 32); 
        const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
        decipher.setAuthTag(authTag);
        
        let decrypted = decipher.update(encrypted, 'hex', 'utf8');
        decrypted += decipher.final('utf8');
        
        return decrypted;
    } catch (error) {
        console.error('Decryption error:', error);
        throw new Error('Failed to decrypt refresh token');
    }
};

/**
 * Définit un refresh token chiffré dans un cookie HTTP sécurisé
 */
export const setRefreshTokenCookie = (res: Response, refreshToken: string): void => {
    const encryptedToken = encryptRefreshToken(refreshToken);
    
    // Auto-détection intelligente de la sécurité des cookies
    const isProduction = process.env.NODE_ENV === 'production';
    const secure = config.cookies.secure !== undefined ? config.cookies.secure : isProduction;
    
    res.cookie(REFRESH_TOKEN_COOKIE_NAME, encryptedToken, {
        httpOnly: true,      
        secure: secure,    
        sameSite: 'strict', 
        maxAge: COOKIE_MAX_AGE, 
        path: '/'         
    });
};

/**
 * Récupère et déchiffre le refresh token depuis les cookies
 */
export const getRefreshTokenFromCookie = (req: Request): string | null => {
    try {
        const encryptedToken = req.cookies?.[REFRESH_TOKEN_COOKIE_NAME];
        
        if (!encryptedToken) {
            return null;
        }
        
        return decryptRefreshToken(encryptedToken);
    } catch (error) {
        console.error('Failed to decrypt refresh token from cookie:', error);
        return null;
    }
};


export const clearRefreshTokenCookie = (res: Response): void => {
    const isProduction = process.env.NODE_ENV === 'production';
    const secure = config.cookies.secure !== undefined ? config.cookies.secure : isProduction;
    
    res.clearCookie(REFRESH_TOKEN_COOKIE_NAME, {
        httpOnly: true,
        secure: secure,
        sameSite: 'strict',
        path: '/'
    });
};

/**
 * Vérifie et récupère l'userId depuis le refresh token dans les cookies
 */
export const getUserIdFromRefreshCookie = (req: Request): string | null => {
    try {
        const refreshToken = getRefreshTokenFromCookie(req);
        
        if (!refreshToken) {
            return null;
        }

        const decoded = verifyRefreshToken(refreshToken);
        return decoded.userId;
    } catch (error) {
        return null;
    }
};
