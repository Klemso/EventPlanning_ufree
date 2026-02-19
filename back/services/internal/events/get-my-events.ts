import connectToDatabase from '@db/postgres-connection';
import { Event } from '@models/event';

import { Response } from 'express';

/**
 * Get events where the authenticated user is either the owner or a participant
 */
export const getMyEvents = async (req: any, res: Response): Promise<void> => {
    try {
        console.log("getMyEvents for user:", req.user.userId);
        
        const userId = req.user.userId;
        
        const db = await connectToDatabase();
        const events = await Event.findByUserId(db, userId);

        console.log("my events: ", events);
        
        // Prepare all fields
        const eventsData = events.map(event => {
            const eventData: any = { ...event };
            return eventData;
        });

        res.status(200).json({
            success: true,
            data: eventsData,
            count: eventsData.length
        });

    } catch (error) {
        console.error('Error retrieving user events:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
}; 
