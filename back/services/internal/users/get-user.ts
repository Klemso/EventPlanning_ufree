import { Request, Response } from 'express';
import connectToDatabase from '@db/postgres-connection';
import { User } from '@models/user';
import { isUUID } from '@helpers/format';

/**
 * Route GET pour récupérer un utilisateur par email, id ou param générique
 * Supporte les formats d'URL :
 * - /user?id=123e4567-e89b-12d3-a456-426614174000
 * - /user?email=test@example.com
 * - /user?param=email_ou_id
 */
export const getUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const db = await connectToDatabase();
    const { email, id, param } = req.query;    // Détermine le paramètre de recherche
    const searchValue = (id || email || param) as string;

    if (!searchValue || typeof searchValue !== 'string') {
      res.status(400).json({ 
        message: 'Missing search parameter. Use ?id=value, ?email=value, or ?param=value' 
      });
      return;
    }

    if (id) {
      if (!isUUID(searchValue)) {
        res.status(400).json({ message: 'You tried to get a user by Id. Either use a valid Id or get by email using the email parameter in your request.' });
        return;
      }
    } else if (email) {
      if (!searchValue.includes('@')) {
        res.status(400).json({ message: 'You tried to get a user by Email. Either use a valid email or get by id using the id parameter in your request.' });
        return;
      }
    }

    const user = await User.findByIdOrEmail(db, searchValue);
    
    if (!user) {
      res.status(404).json({ message: 'No user found with this identifier.' });
      return;
    }

    res.status(200).json({
      message: 'User found successfully',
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