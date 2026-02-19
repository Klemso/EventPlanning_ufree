import { generateUUID, isUUID, toDb } from '@helpers/format';
import bcrypt from 'bcryptjs';
import { Pool } from 'pg';

export type UUID = string;


export interface IUser {
    id?: UUID;
    email: string;
    username: string;
    name: string;
    password: string;
    friendIds?: Array<UUID>;
    photo?: string;
    refreshToken?: string;
}

export class User implements IUser {
    id?: UUID;
    email: string;
    username: string;
    name: string;
    password: string;
    friendIds?: Array<UUID>;
    photo?: string;
    refreshToken?: string;

    constructor({ id, email, username, name, password, friendIds, photo, refreshToken }: IUser) {
    if (!email || typeof email !== 'string') {
        throw new Error('Missing or invalid required property: email in User');
    }

    if (!username || typeof username !== 'string') {
        throw new Error('Missing or invalid required property: username in User');
    }

    if (!name || typeof name !== 'string') {
        throw new Error('Missing or invalid required property: name in User');
    }

    if (!password || typeof password !== 'string') {
        throw new Error('Missing or invalid required property: password in User');
    }

    this.id = id;
    this.email = email;
    this.username = username;
    this.name = name;
    this.password = password;
    this.friendIds = friendIds;
    this.photo = photo;
    this.refreshToken = refreshToken;
    }

    public async hashPassword(): Promise<void> {
        const saltRounds = 12;
        this.password = await bcrypt.hash(this.password, saltRounds);
    }

    public async verifyPassword(plainPassword: string): Promise<boolean> {
        return await bcrypt.compare(plainPassword, this.password);
    }

    public async setRefreshToken(refreshToken: string): Promise<void> {
        if (refreshToken) {
            const saltRounds = 12;
            this.refreshToken = await bcrypt.hash(refreshToken, saltRounds);
        } else {
            this.refreshToken = undefined;
        }
    }

    public async verifyRefreshToken(plainRefreshToken: string): Promise<boolean> {
        if (!this.refreshToken) {
            return false;
        }
        return await bcrypt.compare(plainRefreshToken, this.refreshToken);
    }

    public parse() {
        this.email = this.email.toLowerCase();
        if (this.friendIds) {
            this.friendIds = this.friendIds.filter(id => !!id);
        }
    }


    static createObjectFrom(obj: IUser): User {
    return new User(obj);
    }


    async save(db: Pool): Promise<User> {
        const query = `
            INSERT INTO Users (id, email, password, friendIds, username, name, photo, refreshToken)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            RETURNING id, email, password, friendIds, username, name, photo, refreshToken;
        `;

        const id = this.id || generateUUID();

        const userDataForDb = {
            id,
            email: this.email,
            password: this.password,
            friendIds: this.friendIds || [],
            username: this.username,
            name: this.name,
            photo: this.photo || null,
            refreshToken: this.refreshToken || null
        };
        
        const formattedData = toDb(userDataForDb);
        
        // Extraire les valeurs dans le bon ordre pour la requête SQL
        const values = [
            formattedData.id,
            formattedData.email,
            formattedData.password,
            formattedData.friendIds,
            formattedData.username,
            formattedData.name,
            formattedData.photo,
            formattedData.refreshToken
        ];

        const result = await db.query(query, values);
        const savedUser = result.rows[0];

        return new User({
            id: savedUser.id, 
            email: savedUser.email, 
            username: savedUser.username, 
            name: savedUser.name,
            password: savedUser.password, 
            friendIds: savedUser.friendIds, 
            photo: savedUser.photo,
            refreshToken: savedUser.refreshToken
        });
    }

    public async exists(db: Pool): Promise<void> {
        const query = `SELECT 1 FROM Users WHERE email = $1 LIMIT 1;`;
        const result = await db.query(query, [this.email]);

    if (result.rowCount === null || result.rowCount > 0) {
        throw new Error('User with this email already registered');
        }
    }

    static async findByIdOrEmail(db: Pool, param: string): Promise<User | null> {
        const isEmail = param.includes('@');
        const isValidUUID = isUUID(param);

        if (!isValidUUID && !isEmail) {
            return null; 
        }

        let query: string;
        let searchParam: string;

        if (isEmail) {
            query = `SELECT * FROM Users WHERE email = $1 LIMIT 1;`;
            searchParam = param.toLowerCase();
        } else {
            query = `SELECT * FROM Users WHERE id = $1 LIMIT 1;`;
            searchParam = param; 
        }

        const result = await db.query(query, [searchParam]);

        if (result.rowCount === 0) {
            return null;
        }
        
        const row = result.rows[0];        
        return new User({
            id: row.id,
            email: row.email,
            username: row.username,
            name: row.name,
            password: row.password,
            friendIds: row.friendids, // PostgreSQL convertit en minuscules
            photo: row.photo
            // refreshToken retiré pour la sécurité - utiliser findByIdOrEmailForAuth si nécessaire
        });
    }

    static async findByIdOrEmailForAuth(db: Pool, param: string): Promise<User | null> {
        const isEmail = param.includes('@');
        const isValidUUID = isUUID(param);

        if (!isValidUUID && !isEmail) {
            return null; 
        }

        let query: string;
        let searchParam: string;

        if (isEmail) {
            query = `SELECT * FROM Users WHERE email = $1 LIMIT 1;`;
            searchParam = param.toLowerCase();
        } else {
            query = `SELECT * FROM Users WHERE id = $1 LIMIT 1;`;
            searchParam = param; 
        }

        const result = await db.query(query, [searchParam]);

        if (result.rowCount === 0) {
            return null;
        }
        
        const row = result.rows[0];        
        return new User({
            id: row.id,
            email: row.email,
            username: row.username,
            name: row.name,
            password: row.password,
            friendIds: row.friendids, // PostgreSQL convertit en minuscules
            photo: row.photo,
            refreshToken: row.refreshtoken
        });
    }

    static async findFriendsById(db: Pool, userId: string): Promise<Array<UUID> | null> {
        if (!isUUID(userId)) {
            return null;
        }

        const query = `SELECT friendIds FROM Users WHERE id = $1 LIMIT 1;`;
        const result = await db.query(query, [userId]);

        if (result.rowCount === 0) {
            return null;
        }

        return result.rows[0].friendids || []; // PostgreSQL convertit friendIds en friendids
    }

    static async deleteByIdOrEmail(db: Pool, param: string): Promise<boolean> {
        const isEmail = param.includes('@');
        const isValidUUID = isUUID(param);

        if (!isValidUUID && !isEmail) {
            return false; 
        }

        let query: string;
        let searchParam: string;

        if (isEmail) {
            query = `DELETE FROM Users WHERE email = $1;`;
            searchParam = param.toLowerCase();
        } else {
            query = `DELETE FROM Users WHERE id = $1;`;
            searchParam = param; 
        }

        const result = await db.query(query, [searchParam]);

        return result.rowCount !== null && result.rowCount > 0;
    }

    static async updateById(db: Pool, id: string, updates: Partial<IUser>): Promise<User | null> {
        try {
            const allowedFields = ['email', 'username', 'name', 'password', 'friendIds', 'photo', 'refreshToken'];
            
            const fields = Object.keys(updates);
            if (fields.length === 0) {
                return null;
            }

            const invalidFields = fields.filter(field => !allowedFields.includes(field));
            if (invalidFields.length > 0) {
                throw new Error(`Invalid fields for update: ${invalidFields.join(', ')}`);
            }            
            const setClause = fields.map((field, index) => `${field} = $${index + 2}`).join(', ');
            const query = `UPDATE Users SET ${setClause} WHERE id = $1 RETURNING *;`;
            
            const formattedUpdates = toDb(updates);
            const values = [id, ...fields.map(field => formattedUpdates[field as keyof IUser])];
            
            console.log('Update query:', query);
            console.log('Update values:', values);
            console.log('Formatted updates:', formattedUpdates);

            const result = await db.query(query, values);

            if (result.rowCount === 0) {
                return null;
            }

            const row = result.rows[0];
            return new User({
                id: row.id,
                email: row.email,
                username: row.username,
                name: row.name,
                password: row.password,
                friendIds: row.friendids, // PostgreSQL convertit en minuscules
                photo: row.photo,
                refreshToken: row.refreshtoken // PostgreSQL convertit en minuscules
            });

        } catch (error) {
            console.error('Error updating user:', error);
            throw error;
        }
    }

    static async findByIds(db: Pool, userIds: UUID[]): Promise<User[]> {
        if (!userIds || userIds.length === 0) {
            return [];
        }
        const invalidIds = userIds.filter(id => !isUUID(id));
        if (invalidIds.length > 0) {
            throw new Error(`Invalid UUID format for: ${invalidIds.join(', ')}`);
        }
        const placeholders = userIds.map((_, index) => `$${index + 1}`).join(', ');
        const query = `SELECT * FROM Users WHERE id IN (${placeholders})`;

        const result = await db.query(query, userIds);

        return result.rows.map(row => new User({
            id: row.id,
            email: row.email,
            username: row.username,
            name: row.name,
            password: row.password,
            friendIds: row.friendids, // PostgreSQL convertit en minuscules
            photo: row.photo,
            refreshToken: row.refreshtoken // PostgreSQL convertit en minuscules
        }));
    }

    static async findByName(db: Pool, name: string, limit: number = 10): Promise<User[]> {
        if (!name || typeof name !== 'string' || name.trim().length === 0) {
            return [];
        }

        const searchTerm = `%${name.toLowerCase().trim()}%`;
        const query = `
            SELECT * FROM Users 
            WHERE LOWER(username) LIKE $1 OR LOWER(email) LIKE $1 OR LOWER(name) LIKE $1
            ORDER BY 
                CASE 
                    WHEN LOWER(username) = LOWER($2) THEN 1
                    WHEN LOWER(name) = LOWER($2) THEN 2
                    WHEN LOWER(username) LIKE LOWER($2) || '%' THEN 3
                    WHEN LOWER(name) LIKE LOWER($2) || '%' THEN 4
                    ELSE 5
                END,
                username ASC
            LIMIT $3;
        `;

        const result = await db.query(query, [searchTerm, name.toLowerCase().trim(), limit]);

        return result.rows.map(row => new User({
            id: row.id,
            email: row.email,
            username: row.username,
            name: row.name,
            password: row.password,
            friendIds: row.friendids, // PostgreSQL convertit en minuscules
            photo: row.photo,
            refreshToken: row.refreshtoken // PostgreSQL convertit en minuscules
        }));
    }

    static async findByUsername(db: Pool, username: string, limit: number = 10): Promise<User[]> {
        if (!username || typeof username !== 'string' || username.trim().length === 0) {
            return [];
        }

        const searchTerm = `%${username.toLowerCase().trim()}%`;
        const query = `
            SELECT * FROM Users 
            WHERE LOWER(username) LIKE $1
            ORDER BY 
                CASE 
                    WHEN LOWER(username) = LOWER($2) THEN 1
                    WHEN LOWER(username) LIKE LOWER($2) || '%' THEN 2
                    ELSE 3
                END,
                username ASC
            LIMIT $3;
        `;

        const result = await db.query(query, [searchTerm, username.toLowerCase().trim(), limit]);

        return result.rows.map(row => new User({
            id: row.id,
            email: row.email,
            username: row.username,
            name: row.name,
            password: row.password,
            friendIds: row.friendids, // PostgreSQL convertit en minuscules
            photo: row.photo,
            refreshToken: row.refreshtoken // PostgreSQL convertit en minuscules
        }));
    }
}
