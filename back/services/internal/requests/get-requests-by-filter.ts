import connectToDatabase from '@db/postgres-connection';
import { RequestRequest } from '@models/api-events';
import { Request as RequestModel } from '@models/request';
import { Response } from 'express';

/**
 * Route POST pour récupérer des requêtes avec des filtres
 * 
 * Body: { id?, requestsType?, senderId?, receiverId?, isApproved? }
 * Si aucun filtre n'est fourni (body vide), retourne toutes les requêtes.
 * 
 * Retourne des instances Request complètes.
 * Usage serveur: const requests = await RequestModel.findByFilters(db, filters);
 * Usage HTTP: POST /request avec Authorization Bearer
 */
export const getRequest = async (req: RequestRequest, res: Response): Promise<void> => {
  try {
    const db = await connectToDatabase();
    const filters = req.body || {};

    const requests = await RequestModel.findByFilters(db, filters);
    
    if (requests.length === 0) {
      res.status(404).json({ 
        message: 'No requests found with the provided filters.' 
      });
      return;
    }

    res.status(200).json({
      message: `Found ${requests.length} request(s)`,
      count: requests.length,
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
