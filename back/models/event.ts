import { generateUUID, toDb } from '@helpers/format';
import { Pool } from 'pg';

export type UUID = string;

export interface IEvent {
    id?: UUID;
    ownerId: UUID; //faire methode qui récupère l'objet User
    title: string;
    creationDate?: Date; 
    date: Date;
    participantIds?: Array<UUID>; //faire methode qui récupère l'objet User
    mediaIds?: Array<UUID>;
    location: string;
    body?: string;
    publicParticipantIds?: Array<UUID>;//faire methode qui récupère l'objet User
    privateParticipantIds?: Array<UUID>;//faire methode qui récupère l'objet User
    isPrivate: boolean;
    image?: string;
}

export class Event implements IEvent {
    id?: UUID;
    ownerId: UUID;
    title: string;
    creationDate?: Date;
    date: Date;
    participantIds?: Array<UUID>; 
    mediaIds?: Array<UUID>;
    location: string;
    body?: string;
    publicParticipantIds?: Array<UUID>;
    privateParticipantIds?: Array<UUID>;
    isPrivate: boolean;
    image?: string;

    constructor({ id, ownerId, title, creationDate, date, participantIds, mediaIds, location, body, publicParticipantIds, privateParticipantIds, isPrivate, image }: IEvent) {
        this.id = id;
        this.ownerId = ownerId;
        this.title = title;
        this.creationDate = creationDate;
        this.date = date;
        this.participantIds = participantIds;
        this.mediaIds = mediaIds;
        this.location = location;
        this.body = body;
        this.publicParticipantIds = publicParticipantIds;
        this.privateParticipantIds = privateParticipantIds;
        this.isPrivate = isPrivate;
        this.image = image;
    }

    public parse() {
        // Validation et conversion des dates
        if (this.creationDate) {
            if (typeof this.creationDate === 'string') {
                this.creationDate = new Date(this.creationDate);
            }
            if (isNaN(this.creationDate.getTime())) {
                throw new Error('Invalid creationDate format. Must be a valid date.');
            }
        }

        if (this.date) {
            if (typeof this.date === 'string') {
                this.date = new Date(this.date);
            }
            if (isNaN(this.date.getTime())) {
                throw new Error('Invalid date format. Must be a valid date.');
            }
        }

        // Filtrer les IDs vides dans les arrays
        if (this.participantIds) {
            this.participantIds = this.participantIds.filter(id => !!id);
        }
        if (this.mediaIds) {
            this.mediaIds = this.mediaIds.filter(id => !!id);
        }
        if (this.publicParticipantIds) {
            this.publicParticipantIds = this.publicParticipantIds.filter(id => !!id);
        }
        if (this.privateParticipantIds) {
            this.privateParticipantIds = this.privateParticipantIds.filter(id => !!id);
        }
    }

    static createObjectFrom(obj: IEvent): Event {
        return new Event(obj);
    }


    async save(db: Pool): Promise<Event> {
        const query = `
            INSERT INTO Events (id, ownerId, title, creationDate, date, participantIds, mediaIds, location, body, publicParticipantIds, privateParticipantIds, isPrivate, image)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
            RETURNING id, ownerId, title, creationDate, date, participantIds, mediaIds, location, body, publicParticipantIds, privateParticipantIds, isPrivate, image;
        `;

        const id = this.id || generateUUID();
        const creationDate = this.creationDate || new Date();

        const eventDataForDb = {
            id,
            ownerId: this.ownerId,
            title: this.title,
            creationDate,
            date: this.date,
            participantIds: this.participantIds || [],
            mediaIds: this.mediaIds || [],
            location: this.location,
            body: this.body,
            publicParticipantIds: this.publicParticipantIds || [],
            privateParticipantIds: this.privateParticipantIds || [],
            isPrivate: this.isPrivate,
            image: this.image || null
        };
        
        const formattedData = toDb(eventDataForDb);
        
        // Extraire les valeurs dans le bon ordre pour la requête SQL
        const values = [
            formattedData.id,
            formattedData.ownerId,
            formattedData.title,
            formattedData.creationDate,
            formattedData.date,
            formattedData.participantIds,
            formattedData.mediaIds,
            formattedData.location,
            formattedData.body,
            formattedData.publicParticipantIds,
            formattedData.privateParticipantIds,
            formattedData.isPrivate,
            formattedData.image
        ];

        const result = await db.query(query, values);
        const savedEvent = result.rows[0];

        // Debug: Log the raw database result
        console.log('Raw database result:', savedEvent);

        // Map database result to Event object with proper fallbacks
        const mappedEvent = {
            id: savedEvent.id, 
            ownerId: savedEvent.ownerid || savedEvent.ownerId || eventDataForDb.ownerId, 
            title: savedEvent.title, 
            creationDate: savedEvent.creationdate || savedEvent.creationDate, 
            date: savedEvent.date, 
            participantIds: savedEvent.participantids || savedEvent.participantIds || eventDataForDb.participantIds, 
            mediaIds: savedEvent.mediaids || savedEvent.mediaIds || eventDataForDb.mediaIds, 
            location: savedEvent.location, 
            body: savedEvent.body, 
            publicParticipantIds: savedEvent.publicparticipantids || savedEvent.publicParticipantIds || eventDataForDb.publicParticipantIds, 
            privateParticipantIds: savedEvent.privateparticipantids || savedEvent.privateParticipantIds || eventDataForDb.privateParticipantIds, 
            isPrivate: savedEvent.isprivate !== undefined ? savedEvent.isprivate : (savedEvent.isPrivate !== undefined ? savedEvent.isPrivate : eventDataForDb.isPrivate), 
            image: savedEvent.image 
        };

        console.log('Mapped event:', mappedEvent);

        return new Event(mappedEvent);
    }

    public async exists(db: Pool): Promise<void> {
        if (!this.id) {
            throw new Error('Event ID is required to check existence');
        }
        
        const query = `SELECT 1 FROM Events WHERE id = $1 LIMIT 1;`;
        const result = await db.query(query, [this.id]);

        if (result.rowCount === null || result.rowCount > 0) {
            throw new Error('Event with this ID already exists');
        }
    }




























































    


    static async findById(db: Pool, eventId: string, userId: string): Promise<Event | null> {
        // Récupérer les amis du user
        const friendsResult = await db.query('SELECT friendIds FROM Users WHERE id = $1', [userId]);
        if (friendsResult.rowCount === 0) return null;
        const friendIds: string[] = friendsResult.rows[0].friendids || [];

        // Récupérer l'événement par ID
        const query = `SELECT * FROM Events WHERE id = $1`;
        const result = await db.query(query, [eventId]);
        if (result.rowCount === 0) return null;

        const row = result.rows[0];

        // Vérifier si l'utilisateur a accès à cet événement
        // 1. L'utilisateur est l'owner
        if (row.ownerid === userId) {
            return new Event({
                id: row.id,
                ownerId: row.ownerid,
                title: row.title,
                creationDate: row.creationdate,
                date: row.date,
                participantIds: row.participantids,
                mediaIds: row.mediaids,
                location: row.location,
                body: row.body,
                publicParticipantIds: row.publicparticipantids,
                privateParticipantIds: row.privateparticipantids,
                isPrivate: row.isprivate,
                image: row.image
            });
        }

        // 2. L'événement est public et l'utilisateur est ami avec au moins un participant public
        if (!row.isprivate && row.publicparticipantids && Array.isArray(row.publicparticipantids)) {
            // Vérifier si l'utilisateur est ami avec au moins un participant public
            const hasFriendInParticipants = row.publicparticipantids.some((pid: string) => friendIds.includes(pid));
            
            if (hasFriendInParticipants) {
                return new Event({
                    id: row.id,
                    ownerId: row.ownerid,
                    title: row.title,
                    creationDate: row.creationdate,
                    date: row.date,
                    participantIds: row.participantids,
                    mediaIds: row.mediaids,
                    location: row.location,
                    body: row.body,
                    publicParticipantIds: row.publicparticipantids,
                    privateParticipantIds: row.privateparticipantids,
                    isPrivate: row.isprivate,
                    image: row.image
                });
            }
        }

        // 3. L'événement est privé et l'utilisateur est dans les participants privés
        if (row.isprivate && row.privateparticipantids && Array.isArray(row.privateparticipantids)) {
            const isUserInPrivateParticipants = row.privateparticipantids.includes(userId);
            
            if (isUserInPrivateParticipants) {
                return new Event({
                    id: row.id,
                    ownerId: row.ownerid,
                    title: row.title,
                    creationDate: row.creationdate,
                    date: row.date,
                    participantIds: row.participantids,
                    mediaIds: row.mediaids,
                    location: row.location,
                    body: row.body,
                    publicParticipantIds: row.publicparticipantids,
                    privateParticipantIds: row.privateparticipantids,
                    isPrivate: row.isprivate,
                    image: row.image
                });
            }
        }

        return null;
    }

    static async updateById(db: Pool, eventId: string, userId: string, updateData: Partial<IEvent>): Promise<Event | null> {
        // Vérifier que l'événement existe et que l'utilisateur est l'owner
        const checkQuery = `SELECT * FROM Events WHERE id = $1`;
        const checkResult = await db.query(checkQuery, [eventId]);
        
        if (checkResult.rowCount === 0) {
            return null; // Événement non trouvé
        }
        
        const existingEvent = checkResult.rows[0];
        if (existingEvent.ownerid !== userId) {
            return null; // L'utilisateur n'est pas l'owner
        }

        // Préparer les données de mise à jour
        const updateFields: string[] = [];
        const values: any[] = [];
        let paramIndex = 1;

        // Champs pouvant être mis à jour
        if (updateData.title !== undefined) {
            updateFields.push(`title = $${paramIndex++}`);
            values.push(updateData.title.trim());
        }
        if (updateData.date !== undefined) {
            updateFields.push(`date = $${paramIndex++}`);
            values.push(updateData.date);
        }
        if (updateData.location !== undefined) {
            updateFields.push(`location = $${paramIndex++}`);
            values.push(updateData.location.trim());
        }
        if (updateData.body !== undefined) {
            updateFields.push(`body = $${paramIndex++}`);
            values.push(updateData.body?.trim() || null);
        }
        if (updateData.participantIds !== undefined) {
            updateFields.push(`participantIds = $${paramIndex++}`);
            values.push(updateData.participantIds);
        }
        if (updateData.mediaIds !== undefined) {
            updateFields.push(`mediaIds = $${paramIndex++}`);
            values.push(updateData.mediaIds);
        }
        if (updateData.publicParticipantIds !== undefined) {
            updateFields.push(`publicParticipantIds = $${paramIndex++}`);
            values.push(updateData.publicParticipantIds);
        }
        if (updateData.privateParticipantIds !== undefined) {
            updateFields.push(`privateParticipantIds = $${paramIndex++}`);
            values.push(updateData.privateParticipantIds);
        }
        if (updateData.isPrivate !== undefined) {
            updateFields.push(`isPrivate = $${paramIndex++}`);
            values.push(updateData.isPrivate);
        }
        if (updateData.image !== undefined) {
            updateFields.push(`image = $${paramIndex++}`);
            values.push(updateData.image);
        }

        if (updateFields.length === 0) {
            return null; // Aucune donnée à mettre à jour
        }

        // Ajouter l'ID de l'événement à la fin des valeurs
        values.push(eventId);

        // Construire et exécuter la requête de mise à jour
        const updateQuery = `
            UPDATE Events 
            SET ${updateFields.join(', ')}
            WHERE id = $${paramIndex}
            RETURNING *;
        `;

        const updateResult = await db.query(updateQuery, values);
        
        if ((updateResult.rowCount ?? 0) === 0) {
            return null;
        }

        const updatedEvent = updateResult.rows[0];
        return new Event({
            id: updatedEvent.id,
            ownerId: updatedEvent.ownerid,
            title: updatedEvent.title,
            creationDate: updatedEvent.creationdate,
            date: updatedEvent.date,
            participantIds: updatedEvent.participantids,
            mediaIds: updatedEvent.mediaids,
            location: updatedEvent.location,
            body: updatedEvent.body,
            publicParticipantIds: updatedEvent.publicparticipantids,
            privateParticipantIds: updatedEvent.privateparticipantids,
            isPrivate: updatedEvent.isprivate,
            image: updatedEvent.image
        });
    }

    static async deleteById(db: Pool, eventId: string, userId: string): Promise<boolean> {
        // Vérifier que l'événement existe et que l'utilisateur est l'owner
        const query = `SELECT ownerId FROM Events WHERE id = $1`;
        const result = await db.query(query, [eventId]);
        
        if (result.rowCount === 0) {
            return false; // Événement non trouvé
        }
        
        const event = result.rows[0];
        if (event.ownerid !== userId) {
            return false; // L'utilisateur n'est pas l'owner
        }
        
        // Supprimer l'événement
        const deleteQuery = `DELETE FROM Events WHERE id = $1`;
        const deleteResult = await db.query(deleteQuery, [eventId]);
        
        return (deleteResult.rowCount ?? 0) > 0;
    }

    static async findByDateRange(db: Pool, startDate: Date, endDate: Date, userId: string): Promise<Event[]> {
        // Récupérer les amis du user
        const friendsResult = await db.query('SELECT friendIds FROM Users WHERE id = $1', [userId]);
        if (friendsResult.rowCount === 0) return [];
        const friendIds: string[] = friendsResult.rows[0].friendids || [];

        // Récupérer les events dans la plage de dates
        const query = `
            SELECT * FROM Events 
            WHERE date >= $1 AND date < $2 
            ORDER BY date ASC;
        `;
        const result = await db.query(query, [startDate, endDate]);
        if (result.rowCount === 0) return [];

        // Récupérer tous les participants publics uniques pour vérifier leurs amis
        const allPublicParticipants = new Set<string>();
        result.rows.forEach((row: any) => {
            if (row.publicparticipantids && Array.isArray(row.publicparticipantids)) {
                row.publicparticipantids.forEach((pid: string) => allPublicParticipants.add(pid));
            }
        });

        // Récupérer les amis de tous les participants publics en une seule requête
        const participantsWithFriends: { [key: string]: string[] } = {};
        if (allPublicParticipants.size > 0) {
            const participantIds = Array.from(allPublicParticipants);
            const placeholders = participantIds.map((_, index) => `$${index + 1}`).join(', ');
            const friendsQuery = `SELECT id, friendIds FROM Users WHERE id IN (${placeholders})`;
            const friendsResult = await db.query(friendsQuery, participantIds);
            
            friendsResult.rows.forEach((row: any) => {
                participantsWithFriends[row.id] = row.friendids || [];
            });
        }

        // Filtrer côté JS avec la nouvelle logique
        const filteredEvents = result.rows.filter((row: any) => {
            // Condition 0: L'utilisateur est l'owner de l'événement (TOUJOURS inclure)
            if (row.ownerid === userId) {
                return true;
            }
            
            // Si l'événement est privé, appliquer la logique spéciale
            if (row.isprivate) {
                // Vérifier si l'utilisateur qui fait la requête est un ami de l'owner
                const isUserFriendOfOwner = friendIds.includes(row.ownerid);
                
                // Vérifier si l'utilisateur est dans les participants (tous types confondus)
                const allParticipantIds = [
                    ...(row.participantids || []),
                    ...(row.publicparticipantids || []),
                    ...(row.privateparticipantids || [])
                ];
                const isUserInParticipants = allParticipantIds.includes(userId);
                
                // Si l'utilisateur est ami de l'owner mais pas dans les participants, ne pas montrer l'événement
                if (isUserFriendOfOwner && !isUserInParticipants) {
                    return false;
                }
            }
            
            // Logique existante pour les événements publics
            if (!row.publicparticipantids || !Array.isArray(row.publicparticipantids)) return false;
            
            // Condition 1: Au moins un ami de l'utilisateur est dans publicParticipantIds
            const hasFriendInParticipants = row.publicparticipantids.some((pid: string) => friendIds.includes(pid));
            
            // Condition 2: L'utilisateur qui fait la requête est ami avec un des participants publics
            const isUserFriendWithParticipants = row.publicparticipantids.some((participantId: string) => {
                const participantFriendIds = participantsWithFriends[participantId] || [];
                return participantFriendIds.includes(userId);
            });
            
            return hasFriendInParticipants || isUserFriendWithParticipants;
        });

        return filteredEvents.map((row: any) => new Event({
            id: row.id,
            ownerId: row.ownerid,
            title: row.title,
            creationDate: row.creationdate,
            date: row.date,
            participantIds: row.participantids,
            mediaIds: row.mediaids,
            location: row.location,
            body: row.body,
            publicParticipantIds: row.publicparticipantids,
            privateParticipantIds: row.privateparticipantids,
            isPrivate: row.isprivate,
            image: row.image
        }));
    }

    static async findByUserId(db: Pool, userId: string): Promise<Event[]> {
        // Récupérer les événements où l'utilisateur est owner ou participant
        const query = `
            SELECT * FROM Events 
            WHERE ownerId = $1 
               OR $1 = ANY(participantIds) 
               OR $1 = ANY(publicParticipantIds) 
               OR $1 = ANY(privateParticipantIds)
            ORDER BY date ASC;
        `;
        
        const result = await db.query(query, [userId]);
        
        if (result.rowCount === 0) return [];

        return result.rows.map((row: any) => new Event({
            id: row.id,
            ownerId: row.ownerid,
            title: row.title,
            creationDate: row.creationdate,
            date: row.date,
            participantIds: row.participantids,
            mediaIds: row.mediaids,
            location: row.location,
            body: row.body,
            publicParticipantIds: row.publicparticipantids,
            privateParticipantIds: row.privateparticipantids,
            isPrivate: row.isprivate,
            image: row.image
        }));
    }
}
