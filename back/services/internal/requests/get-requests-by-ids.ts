import connectToDatabase from '@db/postgres-connection';
import { Request as RequestModel } from '@models/request';
import { Request, Response } from 'express';

/**
 * Route POST pour récupérer plusieurs requêtes par leurs IDs
 * 
 * Body: { "requestIds": ["uuid1", "uuid2", ...] }
 * 
 * Retourne des instances Request complètes.
 * Usage serveur: const requests = await RequestModel.findByIds(db, ids);
 * Usage HTTP: POST /requests/by-ids avec Authorization Bearer
 */
export const getRequestsByIds = async (req: Request, res: Response): Promise<void> => {
  try {
    const db = await connectToDatabase();
    const { requestIds } = req.body;

    if (!requestIds || !Array.isArray(requestIds)) {
      res.status(400).json({ 
        message: 'Missing or invalid requestIds array in request body' 
      });
      return;
    }

    if (requestIds.length === 0) {
      res.status(200).json({
        message: 'No requests requested',
        requests: []
      });
      return;
    }

    const requests = await RequestModel.findByIds(db, requestIds);
    
    const foundIds = requests.map(request => request.id);
    const notFoundIds = requestIds.filter(id => !foundIds.includes(id));

    res.status(200).json({
      message: `Found ${requests.length} requests out of ${requestIds.length} requested`,
      requests: requests.map(request => ({
        id: request.id,
        requestsType: request.requestsType,
        senderId: request.senderId,
        receiverId: request.receiverId,
        isApproved: request.isApproved
      })),
      ...(notFoundIds.length > 0 && { notFound: notFoundIds })
    });

  } catch (err: any) {
    res.status(500).json({ message: err.message || 'Internal server error' });
  }
};
