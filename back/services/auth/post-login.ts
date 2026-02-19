import connectToDatabase from '@db/postgres-connection';
import { setRefreshTokenCookie } from '@helpers/cookies';
import { generateTokenPair } from '@helpers/jwt';
import { LoginRequest } from '@models/api-events';
import { User } from '@models/user';
import { Response } from 'express';


/**
 * Required Fields in body:
 *  email: string; password: string;
 * @param email - string
 * @param password - string
 * No More, No less.
 */
export const postLogin = async (req: LoginRequest, res: Response): Promise<void> => {
  try {
    const db = await connectToDatabase();
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ message: 'Missing email or password.' });
      return;
    }

    const user = await User.findByIdOrEmailForAuth(db, email);
    
    if (!user) {
      res.status(404).json({ message: 'Email or password incorrect' });
      return;
    }

    const passwordMatches = await user.verifyPassword(password);

    if (!passwordMatches) {
      res.status(401).json({ message: 'Invalid password.' });
      return;
    }

    const tokens = generateTokenPair(user.id!, user.email);

    // Log the old refresh token from database if it exists
    if (user.refreshToken) {
        console.log('=== OLD REFRESH TOKEN FROM DB ===');
        console.log('Stored Refresh Token (hashed):', user.refreshToken);
        console.log('==================================');
    }

    await user.setRefreshToken(tokens.refreshToken);
    await User.updateById(db, user.id!, { refreshToken: user.refreshToken });

    setRefreshTokenCookie(res, tokens.refreshToken);
    
    // Log the access token for debugging purposes
    console.log('=== LOGIN SUCCESS ===');
    console.log('User ID:', user.id);
    console.log('User Email:', user.email);
    console.log('Access Token:', tokens.accessToken);
    console.log('New Refresh Token (first 20 chars):', tokens.refreshToken.substring(0, 20) + '...');
    console.log('New Refresh Token (hashed in DB):', user.refreshToken);
    console.log('Token Expiry:', new Date(Date.now() + 15 * 60 * 1000).toISOString()); // Assuming 15 min expiry
    console.log('=====================');
    
    res.status(200).json({
      message: 'Login successful',
      accessToken: tokens.accessToken,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        name: user.name,
        friendIds: user.friendIds,
      },
    });

  } catch (err: any) {
    res.status(500).json({ message: err.message || 'Internal server error' });
  }
};
