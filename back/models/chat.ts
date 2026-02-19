import { generateUUID, isUUID, toDb } from '@helpers/format';
import { Pool } from 'pg';

export type UUID = string;

export interface IChat {
    id?: UUID;
    eventId: UUID;
    pendingRequestsIds?: UUID[];
    messageIds?: UUID[];
}

export class Chat implements IChat {
    id?: UUID;
    eventId: UUID;
    pendingRequestsIds?: UUID[];
    messageIds?: UUID[];

    constructor({ id, eventId, pendingRequestsIds, messageIds }: IChat) {
        if (!eventId || typeof eventId !== 'string') {
            throw new Error('Missing or invalid required property: eventId in Chat');
        }

        if (pendingRequestsIds !== undefined && !Array.isArray(pendingRequestsIds)) {
            throw new Error('Invalid property: pendingRequestsIds in Chat (must be an array if provided)');
        }

        if (messageIds !== undefined && !Array.isArray(messageIds)) {
            throw new Error('Invalid property: messageIds in Chat (must be an array if provided)');
        }

        this.id = id;
        this.eventId = eventId;
        this.pendingRequestsIds = pendingRequestsIds || [];
        this.messageIds = messageIds || [];
    }

    public parse() {
        if (!isUUID(this.eventId)) {
            throw new Error('Invalid eventId format. Must be a valid UUID.');
        }

        if (this.pendingRequestsIds) {
            for (const requestId of this.pendingRequestsIds) {
                if (!isUUID(requestId)) {
                    throw new Error(`Invalid UUID format in pendingRequestsIds: ${requestId}`);
                }
            }
        }

        if (this.messageIds) {
            for (const messageId of this.messageIds) {
                if (!isUUID(messageId)) {
                    throw new Error(`Invalid UUID format in messageIds: ${messageId}`);
                }
            }
        }
    }

    static createObjectFrom(obj: IChat): Chat {
        return new Chat(obj);
    }

    async save(db: Pool): Promise<Chat> {
        const query = `
            INSERT INTO Chat (id, eventId, pendingRequestsIds, messageIds)
            VALUES ($1, $2, $3, $4)
            RETURNING id, eventId, pendingRequestsIds, messageIds;
        `;

        const id = this.id || generateUUID();

        const chatDataForDb = {
            id,
            eventId: this.eventId,
            pendingRequestsIds: this.pendingRequestsIds,
            messageIds: this.messageIds
        };
        
        const formattedData = toDb(chatDataForDb);
        
        const values = [
            formattedData.id,
            formattedData.eventId,
            formattedData.pendingRequestsIds,
            formattedData.messageIds
        ];

        const result = await db.query(query, values);
        const savedChat = result.rows[0];

        return new Chat({
            id: savedChat.id,
            eventId: savedChat.eventid,
            pendingRequestsIds: savedChat.pendingrequestsids || [],
            messageIds: savedChat.messageids || []
        });
    }

    static async findByFilters(db: Pool, filters: Partial<IChat>): Promise<Chat[]> {
        const whereConditions: string[] = [];
        const values: any[] = [];
        let paramIndex = 1;

        if (filters.id) {
            if (!isUUID(filters.id)) {
                throw new Error('Invalid UUID format for id filter');
            }
            whereConditions.push(`id = $${paramIndex}`);
            values.push(filters.id);
            paramIndex++;
        }

        if (filters.eventId) {
            if (!isUUID(filters.eventId)) {
                throw new Error('Invalid UUID format for eventId filter');
            }
            whereConditions.push(`eventId = $${paramIndex}`);
            values.push(filters.eventId);
            paramIndex++;
        }

        let query = 'SELECT * FROM Chat';
        if (whereConditions.length > 0) {
            query += ` WHERE ${whereConditions.join(' AND ')}`;
        }
        query += ' ORDER BY id';

        const result = await db.query(query, values);

        return result.rows.map(row => new Chat({
            id: row.id,
            eventId: row.eventid,
            pendingRequestsIds: row.pendingrequestsids || [],
            messageIds: row.messageids || []
        }));
    }

    static async findByIds(db: Pool, chatIds: UUID[]): Promise<Chat[]> {
        if (!chatIds || chatIds.length === 0) {
            return [];
        }
        
        const invalidIds = chatIds.filter(id => !isUUID(id));
        if (invalidIds.length > 0) {
            throw new Error(`Invalid UUID format for: ${invalidIds.join(', ')}`);
        }
        
        const placeholders = chatIds.map((_, index) => `$${index + 1}`).join(', ');
        const query = `SELECT * FROM Chat WHERE id IN (${placeholders})`;

        const result = await db.query(query, chatIds);

        return result.rows.map(row => new Chat({
            id: row.id,
            eventId: row.eventid,
            pendingRequestsIds: row.pendingrequestsids || [],
            messageIds: row.messageids || []
        }));
    }

    static async findByEventId(db: Pool, eventId: UUID): Promise<Chat | null> {
        if (!isUUID(eventId)) {
            throw new Error('Invalid UUID format for eventId');
        }

        const query = 'SELECT * FROM Chat WHERE eventId = $1';
        const result = await db.query(query, [eventId]);

        if (result.rows.length === 0) {
            return null;
        }

        const row = result.rows[0];
        return new Chat({
            id: row.id,
            eventId: row.eventid,
            pendingRequestsIds: row.pendingrequestsids || [],
            messageIds: row.messageids || []
        });
    }

    async addPendingRequest(db: Pool, requestId: UUID): Promise<Chat> {
        if (!isUUID(requestId)) {
            throw new Error('Invalid UUID format for requestId');
        }

        const query = `
            UPDATE Chat 
            SET pendingRequestsIds = array_append(pendingRequestsIds, $1)
            WHERE id = $2
            RETURNING id, eventId, pendingRequestsIds, messageIds;
        `;

        const result = await db.query(query, [requestId, this.id]);
        
        if (result.rows.length === 0) {
            throw new Error('Chat not found');
        }

        const updatedChat = result.rows[0];
        return new Chat({
            id: updatedChat.id,
            eventId: updatedChat.eventid,
            pendingRequestsIds: updatedChat.pendingrequestsids || [],
            messageIds: updatedChat.messageids || []
        });
    }

    async addMessage(db: Pool, messageId: UUID): Promise<Chat> {
        if (!isUUID(messageId)) {
            throw new Error('Invalid UUID format for messageId');
        }

        const query = `
            UPDATE Chat 
            SET messageIds = array_append(messageIds, $1)
            WHERE id = $2
            RETURNING id, eventId, pendingRequestsIds, messageIds;
        `;

        const result = await db.query(query, [messageId, this.id]);
        
        if (result.rows.length === 0) {
            throw new Error('Chat not found');
        }

        const updatedChat = result.rows[0];
        return new Chat({
            id: updatedChat.id,
            eventId: updatedChat.eventid,
            pendingRequestsIds: updatedChat.pendingrequestsids || [],
            messageIds: updatedChat.messageids || []
        });
    }

    static async updateById(db: Pool, chatId: UUID, updates: Partial<IChat>): Promise<Chat | null> {
        if (!isUUID(chatId)) {
            throw new Error('Invalid UUID format for chatId');
        }

        // Vérifier que le chat existe
        const existingChats = await Chat.findByFilters(db, { id: chatId });
        if (existingChats.length === 0) {
            return null;
        }

        const setClauses: string[] = [];
        const values: any[] = [];
        let paramIndex = 1;

        if (updates.eventId !== undefined) {
            if (!isUUID(updates.eventId)) {
                throw new Error('Invalid UUID format for eventId');
            }
            setClauses.push(`eventId = $${paramIndex}`);
            values.push(updates.eventId);
            paramIndex++;
        }

        if (updates.pendingRequestsIds !== undefined) {
            if (!Array.isArray(updates.pendingRequestsIds)) {
                throw new Error('pendingRequestsIds must be an array');
            }
            // Validate all UUIDs in the array
            for (const requestId of updates.pendingRequestsIds) {
                if (!isUUID(requestId)) {
                    throw new Error(`Invalid UUID format in pendingRequestsIds: ${requestId}`);
                }
            }
            setClauses.push(`pendingRequestsIds = $${paramIndex}`);
            values.push(updates.pendingRequestsIds);
            paramIndex++;
        }

        if (updates.messageIds !== undefined) {
            if (!Array.isArray(updates.messageIds)) {
                throw new Error('messageIds must be an array');
            }
            // Validate all UUIDs in the array
            for (const messageId of updates.messageIds) {
                if (!isUUID(messageId)) {
                    throw new Error(`Invalid UUID format in messageIds: ${messageId}`);
                }
            }
            setClauses.push(`messageIds = $${paramIndex}`);
            values.push(updates.messageIds);
            paramIndex++;
        }

        if (setClauses.length === 0) {
            throw new Error('No valid fields to update');
        }

        // Add chatId as the last parameter
        values.push(chatId);

        const query = `
            UPDATE Chat 
            SET ${setClauses.join(', ')}
            WHERE id = $${paramIndex}
            RETURNING id, eventId, pendingRequestsIds, messageIds;
        `;

        const result = await db.query(query, values);
        
        if (result.rows.length === 0) {
            return null;
        }

        const updatedChat = result.rows[0];
        return new Chat({
            id: updatedChat.id,
            eventId: updatedChat.eventid,
            pendingRequestsIds: updatedChat.pendingrequestsids || [],
            messageIds: updatedChat.messageids || []
        });
    }
} 