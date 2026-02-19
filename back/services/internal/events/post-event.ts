import connectToDatabase from '@db/postgres-connection';
import { AuthenticatedEventPostRequest } from '@models/api-events';
import { Event } from '@models/event';
import { Response } from 'express';


export const postEvent = async (req: AuthenticatedEventPostRequest, res: Response): Promise<void> => {
    try {
        console.log("postEvent: ", req.body);
        console.log("User object:", req.user);
        console.log("Authorization header:", req.headers.authorization);
        
        const { 
            title, 
            date, 
            location, 
            body, 
            // participantIds, 
            mediaIds, 
            // publicParticipantIds, 
            // privateParticipantIds, 
            isPrivate = false,
            image 
        } = req.body;
        
        // Récupérer l'ID de l'utilisateur authentifié
        const userId = req.user?.userId;
        
        if (!userId) {
            res.status(401).json({
                success: false,
                message: 'Utilisateur non authentifié'
            });
            return;
        }

        // Validation des champs requis
        if (!title || !date || !location) {
            res.status(400).json({
                success: false,
                message: 'title, date et location sont requis'
            });
            return;
        }

        // Validation de la date
        const eventDate = new Date(date);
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

        // Utiliser l'image directement comme string (URL ou base64)
        let imageString: string | undefined;
        if (image) {
            // Supprimer le préfixe data:image/...;base64, si présent
            imageString = image.replace(/^data:image\/[a-z]+;base64,/, '');
        }


        // Créer l'objet Event
        const event = new Event({
            ownerId: userId,
            title: title.trim(),
            date: eventDate,
            location: location.trim(),
            body: body?.trim(),
            participantIds: [userId],
            mediaIds: mediaIds || [],
            publicParticipantIds: isPrivate ? [] : [userId], // Si public, owner va dans public
            privateParticipantIds: isPrivate ? [userId] : [], // Si privé, owner va dans private
            isPrivate: isPrivate,
            image: imageString
        });

        // Valider et parser l'événement
        try {
            event.parse();
        } catch (error: any) {
            res.status(400).json({
                success: false,
                message: error.message
            });
            return;
        }

        // Vérifier que l'événement n'existe pas déjà (par ID si fourni)
        if (event.id) {
            try {
                await event.exists(await connectToDatabase());
            } catch (error: any) {
                res.status(409).json({
                    success: false,
                    message: error.message
                });
                return;
            }
        }

        // Sauvegarder l'événement
        const db = await connectToDatabase();
        const savedEvent = await event.save(db);

        // Log de création
        console.log('=== EVENT CREATED ===');
        console.log('Event ID:', savedEvent.id);
        console.log('Owner ID:', savedEvent.ownerId);
        console.log('Title:', savedEvent.title);
        console.log('Date:', savedEvent.date);
        console.log('Location:', savedEvent.location);
        console.log('Is Private:', savedEvent.isPrivate);
        console.log('Public Participants:', savedEvent.publicParticipantIds?.length || 0);
        console.log('Private Participants:', savedEvent.privateParticipantIds?.length || 0);
        console.log('====================');

        res.status(201).json({
            success: true,
            message: 'Événement créé avec succès',
            data: {
                id: savedEvent.id,
                ownerId: savedEvent.ownerId,
                title: savedEvent.title,
                creationDate: savedEvent.creationDate,
                date: savedEvent.date,
                participantIds: savedEvent.participantIds,
                mediaIds: savedEvent.mediaIds,
                location: savedEvent.location,
                body: savedEvent.body,
                publicParticipantIds: savedEvent.publicParticipantIds,
                privateParticipantIds: savedEvent.privateParticipantIds,
                isPrivate: savedEvent.isPrivate,
                hasImage: !!savedEvent.image
            }
        });

    } catch (error) {
        console.error('Erreur lors de la création de l\'événement:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur interne du serveur'
        });
    }
}; 