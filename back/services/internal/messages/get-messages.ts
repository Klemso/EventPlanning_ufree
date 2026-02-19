import connectToDatabase from '@db/postgres-connection';
import { Message } from '@models/message';
import { Request, Response } from 'express';

/**
 * Route POST pour récupérer plusieurs messages par leurs IDs
 * 
 * Body: { "messageIds": ["uuid1", "uuid2", ...] }
 * 
 * Retourne des instances Message complètes.
 * Usage serveur: const messages = await Message.findByIds(db, ids); messages[0].exists(db);
 * Usage HTTP: POST /messages avec Authorization Bearer
 */
export const getMessages = async (req: Request, res: Response): Promise<void> => {
  try {
    const db = await connectToDatabase();
    const { messageIds } = req.body;

    if (!messageIds || !Array.isArray(messageIds)) {
      res.status(400).json({ 
        message: 'Missing or invalid messageIds array in request body' 
      });
      return;
    }

    if (messageIds.length === 0) {
      res.status(200).json({
        message: 'No messages requested',
        messages: []
      });
      return;
    }

    const messages = await Message.findByIds(db, messageIds);
    
    const foundIds = messages.map(message => message.id);
    const notFoundIds = messageIds.filter(id => !foundIds.includes(id));

    res.status(200).json({
      message: `Found ${messages.length} messages out of ${messageIds.length} requested`,
      messages: messages, // Renvoie directement les instances Message
      ...(notFoundIds.length > 0 && { notFound: notFoundIds })
    });

  } catch (err: any) {
    res.status(500).json({ message: err.message || 'Internal server error' });
  }
};
