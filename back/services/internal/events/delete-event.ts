import connectToDatabase from '@db/postgres-connection';
import { AuthenticatedRequest } from '@models/api-events';
import { Event } from '@models/event';
import { Response } from 'express';
import { isUUID } from '@helpers/format';

interface DeleteEventRequest {
    eventId: string;
}

export const deleteEvent = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
        console.log("deleteEvent: ", req.body);
        const { eventId } = req.body as DeleteEventRequest;
        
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

        // Validation du format UUID
        if (!isUUID(eventId)) {
            res.status(400).json({
                success: false,
                message: 'Format d\'eventId invalide (UUID requis)'
            });
            return;
        }

        const db = await connectToDatabase();
        const deleted = await Event.deleteById(db, eventId, userId);

        if (!deleted) {
            res.status(404).json({
                success: false,
                message: 'Événement non trouvé ou vous n\'êtes pas autorisé à le supprimer'
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: 'Événement supprimé avec succès'
        });

    } catch (error) {
        console.error('Erreur lors de la suppression de l\'événement:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur interne du serveur'
        });
    }
}; 