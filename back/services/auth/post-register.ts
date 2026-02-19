import connectToDatabase from '@db/postgres-connection';
import { setRefreshTokenCookie } from '@helpers/cookies';
import { generateTokenPair } from '@helpers/jwt';
import { RegisterRequest } from '@models/api-events';
import { User } from '@models/user';
import { Response } from 'express';
import { Pool } from 'pg';

/**
 * Required Fields in body:
 *  email: string; username: string; name: string; password: string;
 * @param email - string
 * @param username - string
 * @param name - string
 * @param password - string
 * 
 * Optional Fields in body:
 * @param friendIds - Array<string>
 * @param photo - string
 */
export const postRegister = async (req: RegisterRequest, res: Response): Promise<void> => {
  try {
    const db: Pool = await connectToDatabase();

    const { email, username, name, password, friendIds, photo } = req.body;

    if (!email || !username || !name || !password) {
      res.status(400).json({ message: 'Missing required fields.' });
      return;
    }

    const newUser = new User({
      email,
      username,
      name,
      password, // Ne pas hasher ici, ce sera fait dans hashPassword()
      friendIds,
      photo,
    });

    newUser.parse();

    await newUser.hashPassword();

    await newUser.exists(db);
    const savedUser = await newUser.save(db);

    const tokens = generateTokenPair(savedUser.id!, savedUser.email);

    await savedUser.setRefreshToken(tokens.refreshToken); //set pour l'objet User (et non dans le cookie)
    await User.updateById(db, savedUser.id!, { refreshToken: savedUser.refreshToken });

    setRefreshTokenCookie(res, tokens.refreshToken);

    res.status(201).json({
      message: 'User successfully registered',
      accessToken: tokens.accessToken,
      user: {
        id: savedUser.id,
        email: savedUser.email,
        username: savedUser.username,
        name: savedUser.name,
        friendIds: savedUser.friendIds,
      },
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message || 'Internal server error' });
  }
};
