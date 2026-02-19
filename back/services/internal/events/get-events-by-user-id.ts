import connectToDatabase from '@db/postgres-connection';
import { AuthenticatedRequest } from '@models/api-events';
import { Event } from '@models/event';
import { Response } from 'express';

export const getEventsByUserId = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
        const userId = req.user.userId;

        const db = await connectToDatabase();
        const events = await Event.findByUserId(db, userId);

        const eventsData = events.map(event => {
            const eventData: any = { ...event };
            
            return eventData;
        });

        res.status(200).json({
            success: true,
            message: 'Événements récupérés avec succès',
            data: eventsData
        });

    } catch (error) {
        console.error('Erreur lors de la récupération des événements:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur interne du serveur'
        });
    }
}; 