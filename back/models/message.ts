import { generateUUID, isUUID, toDb } from '@helpers/format';
import { Pool } from 'pg';

export type UUID = string;

export interface IMessage {
    id?: UUID;
    body: string;
    senderId: UUID; 
    date: Date;
}

export class Message implements IMessage {
    id?: UUID;
    body: string;
    senderId: UUID;
    date: Date;

    constructor({ id, body, senderId, date }: IMessage) {
        if (!body || typeof body !== 'string') {
            throw new Error('Missing or invalid required property: body in Message');
        }

        if (!senderId || typeof senderId !== 'string') {
            throw new Error('Missing or invalid required property: senderId in Message');
        }

        if (!date) {
            throw new Error('Missing required property: date in Message');
        }

        this.id = id;
        this.body = body;
        this.senderId = senderId;
        this.date = date;
    }

    public parse() {
        if (this.date) {
            if (typeof this.date === 'string') {
                this.date = new Date(this.date);
            }
            if (isNaN(this.date.getTime())) {
                throw new Error('Invalid date format. Must be a valid date.');
            }
        }

        if (!this.body || this.body.trim().length === 0) {
            throw new Error('Message body cannot be empty');
        }

        if (!isUUID(this.senderId)) {
            throw new Error('Invalid senderId format. Must be a valid UUID.');
        }
    }

    static createObjectFrom(obj: IMessage): Message {
        return new Message(obj);
    }

    async save(db: Pool): Promise<Message> {
        const query = `
            INSERT INTO Messages (id, body, senderId, date)
            VALUES ($1, $2, $3, $4)
            RETURNING id, body, senderId, date;
        `;

        const id = this.id || generateUUID();

        const messageDataForDb = {
            id,
            body: this.body,
            senderId: this.senderId,
            date: this.date
        };
        
        const formattedData = toDb(messageDataForDb);
        
        const values = [
            formattedData.id,
            formattedData.body,
            formattedData.senderId,
            formattedData.date
        ];

        const result = await db.query(query, values);
        const savedMessage = result.rows[0];

        return new Message({
            id: savedMessage.id,
            body: savedMessage.body,
            senderId: savedMessage.senderId || savedMessage.senderid, // Handle both cases
            date: savedMessage.date
        });
    }

    static async findByIds(db: Pool, messageIds: UUID[]): Promise<Message[]> {
        if (!messageIds || messageIds.length === 0) {
            return [];
        }
        const invalidIds = messageIds.filter(id => !isUUID(id));
        if (invalidIds.length > 0) {
            throw new Error(`Invalid UUID format for: ${invalidIds.join(', ')}`);
        }
        const placeholders = messageIds.map((_, index) => `$${index + 1}`).join(', ');
        const query = `SELECT * FROM Messages WHERE id IN (${placeholders})`;

        const result = await db.query(query, messageIds);

        return result.rows.map((row: any) => new Message({
            id: row.id,
            body: row.body,
            senderId: row.senderid, // PostgreSQL convertit en minuscules
            date: row.date
        }));
    }

    static async deleteById(db: Pool, param: string): Promise<boolean> {
        const isValidUUID = isUUID(param);

        if (!isValidUUID) {
            throw new Error('Invalid UUID format');
        }

        const query = `DELETE FROM Messages WHERE id = $1;`;        

        const result = await db.query(query, [param]);

        return result.rowCount !== null && result.rowCount > 0;
    }

    

}