import { Response } from 'express';
import connectToDatabase from '@db/postgres-connection';
import { User } from '@models/user';
import { PatchUserRequest } from '@models/api-events';
import { isUUID } from '@helpers/format';

/**
 * Route PATCH pour modifier un utilisateur par ID
 * URL: PATCH /user?id=uuid
 * 
 * Required Fields in URL:
 * @param id - string (UUID) - ID de l'utilisateur à modifier (query parameter)
 * 
 * Optional Fields in body (au moins un requis):
 * @param email - string - Adresse email de l'utilisateur
 * @param username - string - Nom d'utilisateur
 * @param name - string - Nom complet de l'utilisateur
 * @param password - string - Mot de passe de l'utilisateur
 * @param friendIds - Array<string> - Liste des IDs des amis
 * @param photo - string - URL ou chemin vers la photo de profil
 * 
 * Forbidden Fields:
 * @param id - Cannot be modified
 */
export const patchUser = async (req: PatchUserRequest, res: Response): Promise<void> => {
  try {
    const db = await connectToDatabase();
    const { id } = req.query;
    const updates = req.body;

    if (!id || typeof id !== 'string' || !isUUID(id)) {
      res.status(400).json({ message: 'Invalid or missing user ID. Must be a valid UUID in query parameter (?id=uuid).' });
      return;
    }
    if (!updates || Object.keys(updates).length === 0) {
      res.status(400).json({ message: 'No updates provided in request body.' });
      return;
    }
    const notAllowed = ['id']; 
    for (const field of notAllowed) {
      if (field in updates) {
        res.status(400).json({ message: `Modification of '${field}' is not allowed` });
        return;
      }
    }

    const existingUser = await User.findByIdOrEmail(db, id);
    if (!existingUser) {
      res.status(404).json({ message: 'User not found with this ID.' });
      return;
    }

    // Handle bi-directional friend removal to keep friend lists consistent
    if ('friendIds' in updates) {
      const oldFriendIds = existingUser.friendIds || [];
      const newFriendIds = updates.friendIds || [];

      // Friends removed from current user's friend list
      const removedFriends = oldFriendIds.filter(fid => !newFriendIds.includes(fid));

      for (const removedFriendId of removedFriends) {
        if (!isUUID(removedFriendId)) continue; // safety check

        const friendUser = await User.findByIdOrEmail(db, removedFriendId);
        if (friendUser && friendUser.friendIds?.includes(id)) {
          friendUser.friendIds = friendUser.friendIds.filter(fid => fid !== id);
          await User.updateById(db, removedFriendId, { friendIds: friendUser.friendIds });
        }
      }
    }

    const updatedUser = await User.updateById(db, id, updates);
    
    if (!updatedUser) {
      res.status(500).json({ message: 'Failed to update user.' });
      return;
    }

    res.status(200).json({
      message: 'User updated successfully',
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        username: updatedUser.username,
        name: updatedUser.name,
        friendIds: updatedUser.friendIds,
        photo: updatedUser.photo
      }
    });

  } catch (err: any) {
    console.error('Error patching user:', err);
    res.status(500).json({ message: err.message || 'Internal server error' });
  }
};
