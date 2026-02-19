import { generateUUID, isUUID, toDb } from '@helpers/format';
import { Pool } from 'pg';

export type UUID = string;

export enum RequestType {
    FRIEND_REQUEST = 'FRIEND_REQUEST',
    EVENT_INVITE = 'EVENT_INVITE',
    GROUP_INVITE = 'GROUP_INVITE',
    // Add more request types as needed
}

export interface IRequest {
    id?: UUID;
    requestsType: RequestType;
    senderId: UUID;
    receiverId: UUID;
    isApproved: boolean;
}

export class Request implements IRequest {
    id?: UUID;
    requestsType: RequestType;
    senderId: UUID;
    receiverId: UUID;
    isApproved: boolean;

    constructor({ id, requestsType, senderId, receiverId, isApproved }: IRequest) {
        if (!requestsType || !Object.values(RequestType).includes(requestsType)) {
            throw new Error('Missing or invalid required property: requestsType in Request');
        }

        if (!senderId || typeof senderId !== 'string') {
            throw new Error('Missing or invalid required property: senderId in Request');
        }

        if (!receiverId || typeof receiverId !== 'string') {
            throw new Error('Missing or invalid required property: receiverId in Request');
        }

        if (typeof isApproved !== 'boolean') {
            throw new Error('Missing or invalid required property: isApproved in Request');
        }

        this.id = id;
        this.requestsType = requestsType;
        this.senderId = senderId;
        this.receiverId = receiverId;
        this.isApproved = isApproved;
    }

    public parse() {
        if (!Object.values(RequestType).includes(this.requestsType)) {
            throw new Error('Invalid requestsType. Must be a valid RequestType enum value.');
        }
        if (!isUUID(this.senderId)) {
            throw new Error('Invalid senderId format. Must be a valid UUID.');
        }

        if (!isUUID(this.receiverId)) {
            throw new Error('Invalid receiverId format. Must be a valid UUID.');
        }
        if (this.senderId === this.receiverId) {
            throw new Error('senderId and receiverId cannot be the same.');
        }
    }

    static createObjectFrom(obj: IRequest): Request {
        return new Request(obj);
    }

    async save(db: Pool): Promise<Request> {
        const query = `
            INSERT INTO Requests (id, requestsType, senderId, receiverId, isApproved)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING id, requestsType, senderId, receiverId, isApproved;
        `;

        const id = this.id || generateUUID();

        const requestDataForDb = {
            id,
            requestsType: this.requestsType,
            senderId: this.senderId,
            receiverId: this.receiverId,
            isApproved: this.isApproved
        };
        
        const formattedData = toDb(requestDataForDb);
        
        const values = [
            formattedData.id,
            formattedData.requestsType,
            formattedData.senderId,
            formattedData.receiverId,
            formattedData.isApproved
        ];

        const result = await db.query(query, values);
        const savedRequest = result.rows[0];
        // Handle both cases: PostgreSQL might return lowercase column names
        const requestsType = savedRequest.requestsType || savedRequest.requeststype;
        const senderId = savedRequest.senderId || savedRequest.senderid;
        const receiverId = savedRequest.receiverId || savedRequest.receiverid;
        const isApproved = savedRequest.isApproved || savedRequest.isapproved;

        return new Request({
            id: savedRequest.id,
            requestsType,
            senderId,
            receiverId,
            isApproved
        });
    }


    static async findByFilters(db: Pool, filters: Partial<IRequest>): Promise<Request[]> {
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

        if (filters.requestsType) {
            if (!Object.values(RequestType).includes(filters.requestsType)) {
                throw new Error('Invalid requestsType filter');
            }
            whereConditions.push(`requestsType = $${paramIndex}`);
            values.push(filters.requestsType);
            paramIndex++;
        }

        if (filters.senderId) {
            if (!isUUID(filters.senderId)) {
                throw new Error('Invalid UUID format for senderId filter');
            }
            whereConditions.push(`senderId = $${paramIndex}`);
            values.push(filters.senderId);
            paramIndex++;
        }

        if (filters.receiverId) {
            if (!isUUID(filters.receiverId)) {
                throw new Error('Invalid UUID format for receiverId filter');
            }
            whereConditions.push(`receiverId = $${paramIndex}`);
            values.push(filters.receiverId);
            paramIndex++;
        }

        if (typeof filters.isApproved === 'boolean') {
            whereConditions.push(`isApproved = $${paramIndex}`);
            values.push(filters.isApproved);
            paramIndex++;
        }

        let query = 'SELECT * FROM Requests';
        if (whereConditions.length > 0) {
            query += ` WHERE ${whereConditions.join(' AND ')}`;
        }
        query += ' ORDER BY id';

        const result = await db.query(query, values);

        return result.rows.map(row => new Request({
            id: row.id,
            requestsType: row.requeststype, 
            senderId: row.senderid,
            receiverId: row.receiverid,
            isApproved: row.isapproved
        }));
    }

    static async findByIds(db: Pool, requestIds: UUID[]): Promise<Request[]> {
        if (!requestIds || requestIds.length === 0) {
            return [];
        }
        const invalidIds = requestIds.filter(id => !isUUID(id));
        if (invalidIds.length > 0) {
            throw new Error(`Invalid UUID format for: ${invalidIds.join(', ')}`);
        }
        const placeholders = requestIds.map((_, index) => `$${index + 1}`).join(', ');
        const query = `SELECT * FROM Requests WHERE id IN (${placeholders})`;

        const result = await db.query(query, requestIds);

        return result.rows.map(row => new Request({
            id: row.id,
            requestsType: row.requeststype, 
            senderId: row.senderid,
            receiverId: row.receiverid,
            isApproved: row.isapproved
        }));
    }

    static async deleteById(db: Pool, requestId: UUID): Promise<boolean> {
        if (!isUUID(requestId)) {
            throw new Error('Invalid UUID format for requestId');
        }

        const query = 'DELETE FROM Requests WHERE id = $1';
        const result = await db.query(query, [requestId]);

        return (result.rowCount ?? 0) > 0;
    }
}
