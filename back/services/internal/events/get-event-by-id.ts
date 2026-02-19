import connectToDatabase from '@db/postgres-connection';
import { isUUID } from '@helpers/format';
import { AuthenticatedRequest } from '@models/api-events';
import { Event } from '@models/event';
import { Response } from 'express';

interface GetEventByIdRequest {
    eventId: string;
}

export const getEventById = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
        console.log("getEventById: ", req.body);
        const { eventId } = req.body as GetEventByIdRequest;
        
        // Récupérer l'ID de l'utilisateur authentifié
        const userId = req.user.userId;
        
        // Validation de l'eventId
        if (!eventId) {
            res.status(400).json({
                success: false,
                message: 'eventId est requis'
            });
            return;
        }

        if (!isUUID(eventId)) {
            res.status(400).json({
                success: false,
                message: 'Format d\'eventId invalide (UUID requis)'
            });
            return;
        }

        const db = await connectToDatabase();
        const event = await Event.findById(db, eventId, userId);

        if (!event) {
            res.status(404).json({
                success: false,
                message: 'Événement non trouvé ou accès non autorisé'
            });
            return;
        }

        // Préparer tous les champs
        const eventData: any = { ...event };

        res.status(200).json({
            success: true,
            data: eventData
        });

    } catch (error) {
        console.error('Erreur lors de la récupération de l\'événement:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur interne du serveur'
        });
    }
}; 