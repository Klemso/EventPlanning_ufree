import connectToDatabase from '@db/postgres-connection';
import { User } from '@models/user';
import { Request, Response } from 'express';

/**
 * Route GET pour rechercher des utilisateurs par nom
 * 
 * Query params: ?name=string&limit=number (optionnel, défaut: 10)
 * 
 * Retourne des instances User complètes.
 * Usage serveur: const users = await User.findByName(db, name, limit);
 * Usage HTTP: GET /users/search/by-name?name=john&limit=5 avec Authorization Bearer
 */
export const getUsersByName = async (req: Request, res: Response): Promise<void> => {
  try {
    const db = await connectToDatabase();
    const { name, limit } = req.query;

    if (!name || typeof name !== 'string') {
      res.status(400).json({ 
        message: 'Missing or invalid name parameter in query string' 
      });
      return;
    }

    if (name.trim().length === 0) {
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

    const users = await User.findByName(db, name, searchLimit);
    
    res.status(200).json({
      message: `Found ${users.length} users matching "${name}"`,
      users: users, // Renvoie directement les instances User
      searchTerm: name,
      limit: searchLimit
    });

  } catch (err: any) {
    res.status(500).json({ message: err.message || 'Internal server error' });
  }
}; 