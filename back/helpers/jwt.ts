import { UUID } from '@models/user';
import jwt from 'jsonwebtoken';
import { config } from '../config';

export interface IAccessTokenPayload {
    userId: UUID;
    email: string;
    type: 'access';
}

export interface IRefreshTokenPayload {
    userId: UUID;
    type: 'refresh';
}

const ACCESS_SECRET = config.jwt.accessSecret;
const REFRESH_SECRET = config.jwt.refreshSecret;
const ACCESS_EXPIRES_IN = config.jwt.accessExpiresIn;
const REFRESH_EXPIRES_IN = config.jwt.refreshExpiresIn;

if (!ACCESS_SECRET || !REFRESH_SECRET) {
    throw new Error('JWT secrets must be defined in environment variables');
}


export const generateAccessToken = (userId: UUID, email: string): string => {
    const payload: IAccessTokenPayload = {
        userId,
        email,
        type: 'access'
    };

    return (jwt as any).sign(payload, ACCESS_SECRET, {
        expiresIn: ACCESS_EXPIRES_IN
    });
};


export const generateRefreshToken = (userId: UUID): string => {
    const payload: IRefreshTokenPayload = {
        userId,
        type: 'refresh'
    };

    return (jwt as any).sign(payload, REFRESH_SECRET, {
        expiresIn: REFRESH_EXPIRES_IN
    });
};


export const verifyAccessToken = (token: string): IAccessTokenPayload => {
    try {
        const decoded = jwt.verify(token, ACCESS_SECRET) as IAccessTokenPayload;

        if (decoded.type !== 'access') {
            throw new Error('Invalid token type');
        }

        return decoded;
    } catch (error) {
        throw new Error('Invalid or expired access token');
    }
};


export const verifyRefreshToken = (token: string): IRefreshTokenPayload => {
    try {
        const decoded = jwt.verify(token, REFRESH_SECRET) as IRefreshTokenPayload;

        if (decoded.type !== 'refresh') {
            throw new Error('Invalid token type');
        }

        return decoded;
    } catch (error) {
        throw new Error('Invalid or expired refresh token');
    }
};


export const generateTokenPair = (userId: UUID, email: string) => {
    return {
        accessToken: generateAccessToken(userId, email),
        refreshToken: generateRefreshToken(userId)
    };
};

export const getUserFromBearerToken = (bearerToken: string): { userId: UUID; email: string } | null => {
    try {
        const token = bearerToken.startsWith('Bearer ') 
            ? bearerToken.substring(7) 
            : bearerToken;
        
        const decoded = verifyAccessToken(token);
        
        return {
            userId: decoded.userId,
            email: decoded.email
        };
    } catch (error) {
        return null;
    }
};

export const getUserIdFromBearerToken = (bearerToken: string): UUID | null => {
    const userInfo = getUserFromBearerToken(bearerToken);
    return userInfo?.userId || null;
};

export const getEmailFromBearerToken = (bearerToken: string): string | null => {
    const userInfo = getUserFromBearerToken(bearerToken);
    return userInfo?.email || null;
};

/**
 * Extrait les informations utilisateur depuis l'header Authorization d'une requête
 */
export const getUserFromAuthHeader = (authHeader: string | undefined): { userId: UUID; email: string } | null => {
    if (!authHeader) {
        return null;
    }
    
    return getUserFromBearerToken(authHeader);
};
