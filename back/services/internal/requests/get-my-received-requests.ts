import connectToDatabase from '@db/postgres-connection';
import { AuthenticatedMyReceivedRequestsRequest } from '@models/api-events';
import { IRequest, Request as RequestModel } from '@models/request';
import { Response } from 'express';

/**
 * Route POST pour récupérer les requêtes reçues par l'utilisateur connecté
 * 
 * Body: { id?, requestsType?, senderId?, isApproved? }
 * Le receiverId est automatiquement défini par l'userId du token JWT.
 * Si aucun filtre n'est fourni (body vide), retourne toutes les requêtes reçues par l'utilisateur.
 * 
 * Retourne des instances Request complètes où receiverId = userId du token.
 * Usage HTTP: POST /my-received-requests avec Authorization Bearer
 */
export const getMyReceivedRequests = async (req: AuthenticatedMyReceivedRequestsRequest, res: Response): Promise<void> => {
  try {
    const db = await connectToDatabase();
    const userId = req.user.userId;
    const filters = req.body || {};

    const finalFilters: Partial<IRequest> = {
      ...filters,
      receiverId: userId
    };

    const requests = await RequestModel.findByFilters(db, finalFilters);
    
    if (requests.length === 0) {
      res.status(404).json({ 
        message: 'No received requests found with the provided filters.' 
      });
      return;
    }

    res.status(200).json({
      message: `Found ${requests.length} received request(s)`,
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
