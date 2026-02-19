import connectToDatabase from '@db/postgres-connection';
import { isUUID } from '@helpers/format';
import { AuthenticatedEventRequest } from '@models/api-events';
import { Event } from '@models/event';
import { Response } from 'express';

export const patchEvent = async (req: AuthenticatedEventRequest, res: Response): Promise<void> => {
    try {
        console.log("patchEvent: ", req.body);
        const { 
            eventId, 
            title, 
            date, 
            location, 
            body, 
            participantIds, 
            mediaIds, 
            publicParticipantIds, 
            privateParticipantIds, 
            isPrivate,
            image 
        } = req.body;
        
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

        // Validation de la date si fournie
        let eventDate: Date | undefined;
        if (date) {
            eventDate = new Date(date);
            if (isNaN(eventDate.getTime())) {
                res.status(400).json({
                    success: false,
                    message: 'Format de date invalide'
                });
                return;
            }
            // Validation que la date n'est pas dans le passé
            if (eventDate < new Date()) {
                res.status(400).json({
                    success: false,
                    message: 'La date de l\'événement ne peut pas être dans le passé'
                });
                return;
            }
        }

        // Utiliser l'image directement comme string (URL ou base64)
        let imageString: string | undefined;
        if (image) {
            // Supprimer le préfixe data:image/...;base64, si présent
            imageString = image.replace(/^data:image\/[a-z]+;base64,/, '');
        }

        // Préparer les données de mise à jour
        const updateData: any = {};
        if (title !== undefined) updateData.title = title;
        if (eventDate !== undefined) updateData.date = eventDate;
        if (location !== undefined) updateData.location = location;
        if (body !== undefined) updateData.body = body;
        if (participantIds !== undefined) updateData.participantIds = participantIds;
        if (mediaIds !== undefined) updateData.mediaIds = mediaIds;
        if (publicParticipantIds !== undefined) updateData.publicParticipantIds = publicParticipantIds;
        if (privateParticipantIds !== undefined) updateData.privateParticipantIds = privateParticipantIds;
        if (isPrivate !== undefined) updateData.isPrivate = isPrivate;
        if (imageString !== undefined) updateData.image = imageString;

        const db = await connectToDatabase();
        const updatedEvent = await Event.updateById(db, eventId, userId, updateData);

        if (!updatedEvent) {
            res.status(404).json({
                success: false,
                message: 'Événement non trouvé ou vous n\'êtes pas autorisé à le modifier'
            });
            return;
        }

        // Préparer la réponse avec tous les champs
        const eventData: any = { ...updatedEvent };

        res.status(200).json({
            success: true,
            message: 'Événement mis à jour avec succès',
            data: eventData
        });

    } catch (error) {
        console.error('Erreur lors de la mise à jour de l\'événement:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur interne du serveur'
        });
    }
}; 