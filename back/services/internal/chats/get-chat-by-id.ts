import connectToDatabase from '@db/postgres-connection';
import { Chat } from '@models/chat';
import { Request, Response } from 'express';

/**
 * Route GET pour récupérer un chat par son ID
 * Supporte le format d'URL :
 * - /chat?id=123e4567-e89b-12d3-a456-426614174000
 */
export const getChatById = async (req: Request, res: Response): Promise<void> => {
  try {
    const db = await connectToDatabase();
    const { id } = req.query;

    if (!id || typeof id !== 'string') {
      res.status(400).json({ 
        message: 'Missing required parameter: id. Use ?id=chatUUID' 
      });
      return;
    }

    const chats = await Chat.findByFilters(db, { id });
    
    if (chats.length === 0) {
      res.status(404).json({ message: 'No chat found with this ID.' });
      return;
    }

    const chat = chats[0];

    res.status(200).json({
      message: 'Chat found successfully',
      chat: {
        id: chat.id,
        eventId: chat.eventId,
        pendingRequestsIds: chat.pendingRequestsIds,
        messageIds: chat.messageIds,
      },
    });

  } catch (err: any) {
    // Gérer les erreurs de validation UUID du modèle
    if (err.message && err.message.includes('Invalid UUID format')) {
      res.status(400).json({ message: err.message });
      return;
    }
    res.status(500).json({ message: err.message || 'Internal server error' });
  }
}; 