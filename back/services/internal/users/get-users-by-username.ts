import connectToDatabase from '@db/postgres-connection';
import { User } from '@models/user';
import { Request, Response } from 'express';

/**
 * Route GET pour rechercher des utilisateurs par username
 * 
 * Query params: ?username=string&limit=number (optionnel, défaut: 10)
 * 
 * Retourne des instances User complètes.
 * Usage serveur: const users = await User.findByUsername(db, username, limit);
 * Usage HTTP: GET /users/search/by-username?username=john&limit=5 avec Authorization Bearer
 */
export const getUsersByUsername = async (req: Request, res: Response): Promise<void> => {
  try {
    const db = await connectToDatabase();
    const { username, limit } = req.query;

    if (!username || typeof username !== 'string') {
      res.status(400).json({ 
        message: 'Missing or invalid username parameter in query string' 
      });
      return;
    }

    if (username.trim().length === 0) {
      res.status(200).json({
        message: 'Empty search term provided',
        users: []
      });
      return;
    }

    // Validation du limit si fourni
    const searchLimit = limit && typeof limit === 'string' && !isNaN(Number(limit)) && Number(limit) > 0 && Number(limit) <= 50 
      ? Number(limit) 
      : 10;

    const users = await User.findByUsername(db, username, searchLimit);
    
    res.status(200).json({
      message: `Found ${users.length} users with username matching "${username}"`,
      users: users, // Renvoie directement les instances User
      searchTerm: username,
      limit: searchLimit
    });

  } catch (err: any) {
    res.status(500).json({ message: err.message || 'Internal server error' });
  }
}; 