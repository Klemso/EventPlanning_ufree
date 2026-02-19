import connectToDatabase from '@db/postgres-connection';
import { Chat } from '@models/chat';
import { Response } from 'express';
import { AuthenticatedPatchMessageRequest } from '@models/api-events';

/**
 * Route PATCH pour modifier un chat par ID
 * URL: PATCH /chat?id=uuid
 * 
 * Required Fields in URL:
 * @param id - string (UUID) - ID du chat à modifier (query parameter)
 * 
 * Optional Fields in body (au moins un requis):
 * @param pendingRequestsIds - UUID[] - Tableau des IDs de requêtes en attente
 * @param messageIds - UUID[] - Tableau des IDs de messages
 * 
 * Forbidden Fields:
 * @param id - Cannot be modified
 * @param eventId - Cannot be modified
 */
export const patchChat = async (req: AuthenticatedPatchMessageRequest, res: Response): Promise<void> => {
  try {
    const db = await connectToDatabase();
    const { id } = req.query;
    const updates = req.body;

    if (!id || typeof id !== 'string') {
      res.status(400).json({ 
        message: 'Missing chat ID. Must be provided in query parameter (?id=uuid).' 
      });
      return;
    }

    if (!updates || Object.keys(updates).length === 0) {
      res.status(400).json({ 
        message: 'No updates provided in request body.' 
      });
      return;
    }

    // Champs interdits à la modification
    const notAllowed = ['id']; 
    for (const field of notAllowed) {
      if (field in updates) {
        res.status(400).json({ 
          message: `Modification of '${field}' is not allowed` 
        });
        return;
      }
    }

    const updatedChat = await Chat.updateById(db, id, updates);
    
    if (!updatedChat) {
      res.status(404).json({ 
        message: 'Chat not found with this ID.' 
      });
      return;
    }

    res.status(200).json({
      message: 'Chat updated successfully',
      chat: {
        id: updatedChat.id,
        eventId: updatedChat.eventId,
        pendingRequestsIds: updatedChat.pendingRequestsIds,
        messageIds: updatedChat.messageIds
      }
    });

  } catch (err: any) {
    console.error('Error patching chat:', err);
    // Gérer les erreurs de validation du modèle
    if (err.message && (err.message.includes('Invalid UUID format') || 
                        err.message.includes('must be an array') ||
                        err.message.includes('No valid fields to update'))) {
      res.status(400).json({ message: err.message });
      return;
    }
    res.status(500).json({ 
      message: err.message || 'Internal server error' 
    });
  }
}; 