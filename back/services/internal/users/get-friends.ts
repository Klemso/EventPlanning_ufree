import connectToDatabase from '@db/postgres-connection';
import { User } from '@models/user';
import { Request, Response } from 'express';

/**
 * Route GET pour avoir la liste d'amis d'un user:
 * @param id - string (UUID) - ID de l'utilisateur (query parameter)
 * Returns:
 * @param friendIds - Array of UUID
 */
export const getFriends = async (req: Request, res: Response): Promise<void> => {
  try {
    const db = await connectToDatabase();
    const { id } = req.query;

    if (!id || typeof id !== 'string') {
      res.status(400).json({ 
        message: 'Missing required parameter: id. Use ?id=userUUID' 
      });
      return;
    }

    const friendIds = await User.findFriendsById(db, id);
    
    if (friendIds === null) {
      res.status(404).json({ message: 'No user found with this ID.' });
      return;
    }

    res.status(200).json({
      message: 'Friends list retrieved successfully',
      friendIds: friendIds,
    });

  } catch (err: any) {
    if (err.message && err.message.includes('Invalid UUID format')) {
      res.status(400).json({ message: err.message });
      return;
    }
    res.status(500).json({ message: err.message || 'Internal server error' });
  }
};