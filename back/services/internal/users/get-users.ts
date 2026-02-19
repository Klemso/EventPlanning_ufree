import connectToDatabase from '@db/postgres-connection';
import { User } from '@models/user';
import { Request, Response } from 'express';

/**
 * Route POST pour récupérer plusieurs utilisateurs par leurs IDs
 * 
 * Body: { "userIds": ["uuid1", "uuid2", ...] }
 * 
 * Retourne des instances User complètes.
 * Usage serveur: const users = await User.findByIds(db, ids); users[0].exists(db);
 * Usage HTTP: POST /users avec Authorization Bearer
 */
export const getUsers = async (req: Request, res: Response): Promise<void> => {
  try {
    const db = await connectToDatabase();
    const { userIds } = req.body;

    if (!userIds || !Array.isArray(userIds)) {
      res.status(400).json({ 
        message: 'Missing or invalid userIds array in request body' 
      });
      return;
    }

    if (userIds.length === 0) {
      res.status(200).json({
        message: 'No users requested',
        users: []
      });
      return;
    }

    const users = await User.findByIds(db, userIds);
    
    const foundIds = users.map(user => user.id);
    const notFoundIds = userIds.filter(id => !foundIds.includes(id));

    res.status(200).json({
      message: `Found ${users.length} users out of ${userIds.length} requested`,
      users: users, // Renvoie directement les instances User
      ...(notFoundIds.length > 0 && { notFound: notFoundIds })
    });

  } catch (err: any) {
    res.status(500).json({ message: err.message || 'Internal server error' });
  }
};
