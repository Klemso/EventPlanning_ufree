import connectToDatabase from '@db/postgres-connection';
import { isUUID } from '@helpers/format';
import { AuthenticatedRequest } from '@models/api-events';
import { Request as RequestModel } from '@models/request';
import { Response } from 'express';

/**
 * Route DELETE pour supprimer une requête par id
 * - /request?id=123e4567-e89b-12d3-a456-426614174000
 * Seul l'expéditeur ou le destinataire de la requête peut la supprimer
 */
export const deleteRequest = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const db = await connectToDatabase();
    const { id } = req.query;
    const userId = req.user.userId;

    if (!id || typeof id !== 'string') {
      res.status(400).json({ 
        message: 'Missing request ID. Use ?id=value' 
      });
      return;
    }

    if (!isUUID(id)) {
      res.status(400).json({ 
        message: 'Invalid request ID format. Must be a valid UUID.' 
      });
      return;
    }

    const requests = await RequestModel.findByIds(db, [id]);
    
    if (requests.length === 0) {
      res.status(404).json({ message: 'No request found with this identifier.' });
      return;
    }

    const request = requests[0];

    // Vérifier que l'utilisateur est soit l'expéditeur soit le destinataire
    if (request.senderId !== userId && request.receiverId !== userId) {
      res.status(401).json({ 
        message: 'Unauthorized: You can only delete requests you sent or received' 
      });
      return;
    }

    const deleted = await RequestModel.deleteById(db, id);
    
    if (!deleted) {
      res.status(500).json({ message: 'Request deletion failed.' });
      return;
    }

    res.status(200).json({
      message: 'Request deleted successfully',
      requestId: id
    });

  } catch (err: any) {
    res.status(500).json({ message: err.message || 'Internal server error' });
  }
}; 