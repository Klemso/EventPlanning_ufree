import connectToDatabase from '@db/postgres-connection';
import { AuthenticatedRequestsRequest } from '@models/api-events';
import { IRequest, Request as RequestModel } from '@models/request';
import { Response } from 'express';


/**
 * Route POST pour récupérer les requêtes envoyées par l'utilisateur connecté
 * 
 * Body: { id?, requestsType?, receiverId?, isApproved? }
 * Le senderId est automatiquement défini par l'userId du token JWT.
 * Si aucun filtre n'est fourni (body vide), retourne toutes les requêtes envoyées par l'utilisateur.
 * 
 * Retourne des instances Request complètes où senderId = userId du token.
 * Usage HTTP: POST /my-sent-requests avec Authorization Bearer
 */
export const getMySentRequests = async (req: AuthenticatedRequestsRequest, res: Response): Promise<void> => {
  try {
    const db = await connectToDatabase();
    const userId = req.user.userId;
    const filters = req.body || {};

    const finalFilters: Partial<IRequest> = {
      ...filters,
      senderId: userId
    };

    const requests = await RequestModel.findByFilters(db, finalFilters);
    
    if (requests.length === 0) {
      res.status(404).json({ 
        message: 'No sent requests found with the provided filters.' 
      });
      return;
    }

    res.status(200).json({
      message: `Found ${requests.length} sent request(s)`,
      count: requests.length,
      userId: userId,
      filters: filters, 
      requests: requests.map(request => ({
        id: request.id,
        requestsType: request.requestsType,
        senderId: request.senderId,
        receiverId: request.receiverId,
        isApproved: request.isApproved
      }))
    });

  } catch (err: any) {
    res.status(500).json({ message: err.message || 'Internal server error' });
  }
};
