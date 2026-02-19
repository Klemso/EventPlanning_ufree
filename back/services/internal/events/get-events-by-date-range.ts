import connectToDatabase from '@db/postgres-connection';
import { AuthenticatedEventsDateRequest } from '@models/api-events';
import { Event } from '@models/event';

import { Response } from 'express';

//Tout refaire pour auth
export const getEventsByDateRange = async (req: AuthenticatedEventsDateRequest, res: Response): Promise<void> => {
    try {
        console.log("getEventsByDateRange: ", req.body);
        const { startDate, endDate } = req.body;
        
        const userId = req.user.userId;
        
        // Validation des dates
        if (!startDate || !endDate) {
            res.status(400).json({
                success: false,
                message: 'startDate et endDate sont requis'
            });
            return;
        }

        const start = new Date(startDate);
        const end = new Date(endDate);

        if (isNaN(start.getTime()) || isNaN(end.getTime())) {
            res.status(400).json({
                success: false,
                message: 'Format de date invalide'
            });
            return;
        }

        if (start > end) {
            res.status(400).json({
                success: false,
                message: 'startDate doit être antérieure à endDate'
            });
            return;
        }

        const db = await connectToDatabase();
        const events = await Event.findByDateRange(db, start, end, userId);

        console.log("events: ", events);
        
        // Préparer tous les champs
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
        console.error('Erreur lors de la récupération des événements:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur interne du serveur'
        });
    }
}; 