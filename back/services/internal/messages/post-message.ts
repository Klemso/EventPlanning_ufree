import connectToDatabase from '@db/postgres-connection';
import { AuthenticatedPostMessageRequest } from '@models/api-events';
import { Message } from '@models/message';
import { Response } from 'express';
import { Pool } from 'pg';


/**
 * Required Fields in body:
 * @param body - string
 * @param senderId - UUID
 * @param date - Date
 * No More, No less.
 */
import { validate as isUuid } from 'uuid';

export const postMessage = async (req: AuthenticatedPostMessageRequest, res: Response): Promise<void> => {
  try {
    const db: Pool = await connectToDatabase();
    
    let { body, senderId, date } = req.body;

    if (!senderId || !date || !body) {
      res.status(400).json({ message: 'Missing required field' });
      return;
    }

    // Convert senderId to UUID if it's a string and validate
    if (typeof senderId === 'string') {
      if (!isUuid(senderId)) {
        res.status(400).json({ message: 'Invalid senderId UUID format' });
        return;
      }
      // If you want to ensure it's a canonical UUID string, you can keep as is
      // If you want to convert to Buffer or other, adjust here
    }

    const newMessage = new Message({
      body,
      senderId,
      date
    });

    newMessage.parse();

    const savedMessage = await newMessage.save(db);

    res.status(201).json({
      message: 'Message successfully registered',
      saved_message: {
        id: savedMessage.id,
        body: savedMessage.body,
        senderId: savedMessage.senderId,
        date: savedMessage.date,
      },
    });
  }
  catch (err: any) {
    res.status(500).json({ message: err.message || 'Internal server error' });
  }
};
