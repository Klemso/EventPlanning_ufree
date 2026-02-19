import connectToDatabase from '@db/postgres-connection';
import { AuthenticatedRequestsRequest } from '@models/api-events';
import { Request as RequestModel } from '@models/request';
import { Response } from 'express';
import { Pool } from 'pg';

/**
 * Route POST pour créer une nouvelle requête
 * 
 * Required Fields in body:
 * @param requestsType - RequestType (FRIEND_REQUEST, EVENT_INVITE, GROUP_INVITE)
 * @param receiverId - UUID
 * @param isApproved - boolean
 * 
 * Le senderId est automatiquement défini par l'userId du token JWT.
 */
export const postRequest = async (req: AuthenticatedRequestsRequest, res: Response): Promise<void> => {
  try {
    const db: Pool = await connectToDatabase();
    const userId = req.user.userId;
    const { requestsType, receiverId, isApproved } = req.body;

    if (!requestsType || !receiverId || typeof isApproved !== 'boolean') {
      res.status(400).json({ 
        message: 'Missing required fields: requestsType, receiverId, isApproved are all required' 
      });
      return;
    }

    const newRequest = new RequestModel({
      requestsType,
      senderId: userId, 
      receiverId,
      isApproved
    });

    newRequest.parse();

    const savedRequest = await newRequest.save(db);

    res.status(201).json({
      message: 'Request successfully created',
      saved_request: {
        id: savedRequest.id,
        requestsType: savedRequest.requestsType,
        senderId: savedRequest.senderId,
        receiverId: savedRequest.receiverId,
        isApproved: savedRequest.isApproved
      }
    });

  } catch (err: any) {
    res.status(500).json({ message: err.message || 'Internal server error' });
  }
};
