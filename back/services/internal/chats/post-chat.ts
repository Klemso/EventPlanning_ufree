import connectToDatabase from '@db/postgres-connection';
import { AuthenticatedChatRequest } from '@models/api-events';
import { Chat } from '@models/chat';
import { Response } from 'express';
import { Pool } from 'pg';

/**
 * Route POST pour créer un nouveau chat
 * 
 * Required Fields in body:
 * @param eventId - UUID - ID de l'événement associé au chat
 * 
 * Optional Fields in body:
 * @param pendingRequestsIds - UUID[] - Tableau des IDs de requêtes en attente (défaut: [])
 * @param messageIds - UUID[] - Tableau des IDs de messages (défaut: [])
 */
export const postChat = async (req: AuthenticatedChatRequest, res: Response): Promise<void> => {
  try {
    const db: Pool = await connectToDatabase();
    const { eventId, pendingRequestsIds, messageIds } = req.body;

    if (!eventId) {
      res.status(400).json({ 
        message: 'Missing required field: eventId is required' 
      });
      return;
    }

    // Vérifier si un chat existe déjà pour cet événement
    const existingChat = await Chat.findByEventId(db, eventId);
    if (existingChat) {
      res.status(409).json({
        message: 'A chat already exists for this event',
        existingChat: {
          id: existingChat.id,
          eventId: existingChat.eventId,
          pendingRequestsIds: existingChat.pendingRequestsIds,
          messageIds: existingChat.messageIds
        }
      });
      return;
    }

    const newChat = new Chat({
      eventId,
      pendingRequestsIds,
      messageIds
    });

    newChat.parse();

    const savedChat = await newChat.save(db);

    res.status(201).json({
      message: 'Chat successfully created',
      chat: {
        id: savedChat.id,
        eventId: savedChat.eventId,
        pendingRequestsIds: savedChat.pendingRequestsIds,
        messageIds: savedChat.messageIds
      }
    });

  } catch (err: any) {
    res.status(500).json({ message: err.message || 'Internal server error' });
  }
}; 