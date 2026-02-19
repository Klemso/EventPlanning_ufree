import connectToDatabase from '@db/postgres-connection';
import { AuthenticatedRequest } from '@models/api-events';
import { Message } from '@models/message';
import { Response } from 'express';


/**
 * Route DELETE pour supprimer un message par id
 * - /message?id=123e4567-e89b-12d3-a456-426614174000
 * Seul l'expéditeur du message peut le supprimer
 */
export const deleteMessage = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const db = await connectToDatabase();
    const { id } = req.query;
    const userId = req.user.userId;

    if (!id || typeof id !== 'string') {
      res.status(400).json({ 
        message: 'Missing message ID. Use ?id=value' 
      });
      return;
    }

    const messages = await Message.findByIds(db, [id]);
    
    if (messages.length === 0) {
      res.status(404).json({ message: 'No message found with this identifier.' });
      return;
    }

    const message = messages[0];

    //normalement ca sert à rien masi on sait jamais
    if (message.senderId !== userId) {
      res.status(401).json({ 
        message: 'Unauthorized: You can only delete your own messages' 
      });
      return;
    }

    const deleted = await Message.deleteById(db, id);
    
    if (!deleted) {
      res.status(500).json({ message: 'Message deletion failed.' });
      return;
    }

    res.status(200).json({
      message: 'Message deleted successfully',
      messageId: id
    });

  } catch (err: any) {
    res.status(500).json({ message: err.message || 'Internal server error' });
  }
};
