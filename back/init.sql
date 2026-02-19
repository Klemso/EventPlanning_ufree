-- Initialisation de la base de données Pool
-- Ce fichier sera exécuté automatiquement lors du premier démarrage du conteneur

-- Création des extensions utiles
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE Users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255),
    password VARCHAR(255),
    friendIds UUID[], -- array of user ids
    username VARCHAR(100),
    name VARCHAR(255),
    photo VARCHAR(255),
    refreshToken VARCHAR(255)
);

CREATE TABLE Groups (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ownerId UUID REFERENCES Users(id) ON DELETE CASCADE,
    name VARCHAR(255),
    memberIds UUID[] -- array of user ids
);

CREATE TABLE Media (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    data BYTEA
);

CREATE TABLE Events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ownerId UUID REFERENCES Users(id) ON DELETE CASCADE,
    title VARCHAR(255),
    creationDate TIMESTAMP,
    date TIMESTAMP,
    participantIds UUID[], -- array of user ids
    mediaIds UUID[], -- array of media ids
    location VARCHAR(255),
    body TEXT,
    publicParticipantIds UUID[], -- array of user ids
    privateParticipantIds UUID[], -- array of user ids
    isPrivate BOOLEAN,
    image VARCHAR(255) -- reference to preview image or similar
);

CREATE TABLE Messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    body TEXT,
    senderId UUID REFERENCES Users(id) ON DELETE CASCADE,
    date TIMESTAMP
);

CREATE TABLE Requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    requestsType VARCHAR(50), -- or ENUM ?
    senderId UUID REFERENCES Users(id) ON DELETE CASCADE,
    receiverId UUID REFERENCES Users(id) ON DELETE CASCADE,
    isApproved BOOLEAN
);

CREATE TABLE Chat (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    eventId UUID REFERENCES Events(id) ON DELETE CASCADE,
    pendingRequestsIds UUID[], -- array of request ids (fixed typo)
    messageIds UUID[] -- array of message ids
);

-- Population de données de test
-- Insertion de 7 utilisateurs avec des UUIDs correctement convertis
INSERT INTO Users (id, email, password, username, name, friendIds) VALUES 
    ('839c7377-1c65-41be-ba52-e88db7cede09'::UUID, 'alice@example.com', crypt('password123', gen_salt('bf')), 'Alice', 'Alice Johnson', ARRAY[]::UUID[]),
    ('5a5fe3b3-2970-4e72-b902-545944bbd1c4'::UUID, 'bob@example.com', crypt('password456', gen_salt('bf')), 'Bob', 'Bob Smith', ARRAY[]::UUID[]),
    ('f6eaf90f-7d3d-4f0a-a9aa-c882f971344f'::UUID, 'charlie@example.com', crypt('password789', gen_salt('bf')), 'Charlie', 'Charlie Brown', ARRAY[]::UUID[]),
    ('13cf533b-0b7d-4b7a-a37a-ddb201d2962b'::UUID, 'diana@example.com', crypt('password101', gen_salt('bf')), 'Diana', 'Diana Prince', ARRAY[]::UUID[]),
    ('3c916a64-aaeb-49ca-b3d4-cc4d0994ffae'::UUID, 'emma@example.com', crypt('password202', gen_salt('bf')), 'Emma', 'Emma Wilson', ARRAY[]::UUID[]),
    ('ec4af15d-85cb-436e-88b6-559afb867152'::UUID, 'frank@example.com', crypt('password303', gen_salt('bf')), 'Frank', 'Frank Miller', ARRAY[]::UUID[]),
    ('94dbbbb6-3352-4fcf-b0fa-5e881db2b763'::UUID, 'grace@example.com', crypt('password404', gen_salt('bf')), 'Grace', 'Grace Kelly', ARRAY[]::UUID[]);

-- Configuration des amitiés avec les IDs fixes (convertis en UUID)
-- Alice est amie avec Bob, Charlie et Diana
UPDATE Users SET friendIds = ARRAY['5a5fe3b3-2970-4e72-b902-545944bbd1c4'::UUID, 'f6eaf90f-7d3d-4f0a-a9aa-c882f971344f'::UUID, '13cf533b-0b7d-4b7a-a37a-ddb201d2962b'::UUID] WHERE id = '839c7377-1c65-41be-ba52-e88db7cede09'::UUID;

-- Bob est amie avec Alice, Emma et Frank
UPDATE Users SET friendIds = ARRAY['839c7377-1c65-41be-ba52-e88db7cede09'::UUID, '3c916a64-aaeb-49ca-b3d4-cc4d0994ffae'::UUID, 'ec4af15d-85cb-436e-88b6-559afb867152'::UUID] WHERE id = '5a5fe3b3-2970-4e72-b902-545944bbd1c4'::UUID;

-- Charlie est amie avec Alice et Grace
UPDATE Users SET friendIds = ARRAY['839c7377-1c65-41be-ba52-e88db7cede09'::UUID, '94dbbbb6-3352-4fcf-b0fa-5e881db2b763'::UUID] WHERE id = 'f6eaf90f-7d3d-4f0a-a9aa-c882f971344f'::UUID;

-- Diana est amie avec Alice et Emma
UPDATE Users SET friendIds = ARRAY['839c7377-1c65-41be-ba52-e88db7cede09'::UUID, '3c916a64-aaeb-49ca-b3d4-cc4d0994ffae'::UUID] WHERE id = '13cf533b-0b7d-4b7a-a37a-ddb201d2962b'::UUID;

-- Emma est amie avec Bob et Diana
UPDATE Users SET friendIds = ARRAY['5a5fe3b3-2970-4e72-b902-545944bbd1c4'::UUID, '13cf533b-0b7d-4b7a-a37a-ddb201d2962b'::UUID] WHERE id = '3c916a64-aaeb-49ca-b3d4-cc4d0994ffae'::UUID;

-- Frank est amie avec Bob et Grace
UPDATE Users SET friendIds = ARRAY['5a5fe3b3-2970-4e72-b902-545944bbd1c4'::UUID, '94dbbbb6-3352-4fcf-b0fa-5e881db2b763'::UUID] WHERE id = 'ec4af15d-85cb-436e-88b6-559afb867152'::UUID;

-- Grace est amie avec Charlie et Frank
UPDATE Users SET friendIds = ARRAY['f6eaf90f-7d3d-4f0a-a9aa-c882f971344f'::UUID, 'ec4af15d-85cb-436e-88b6-559afb867152'::UUID] WHERE id = '94dbbbb6-3352-4fcf-b0fa-5e881db2b763'::UUID;
    
    -- Insertion des événements d'Alice (3 événements - 2 publics, 1 privé)
    INSERT INTO Events (id, ownerId, title, creationDate, date, participantIds, location, body, publicParticipantIds, privateParticipantIds, isPrivate) VALUES 
        (uuid_generate_v4(), '839c7377-1c65-41be-ba52-e88db7cede09'::UUID, 'Soirée Cinéma Marvel', NOW(), NOW() + INTERVAL '5 days', ARRAY['839c7377-1c65-41be-ba52-e88db7cede09'::UUID, '5a5fe3b3-2970-4e72-b902-545944bbd1c4'::UUID, 'f6eaf90f-7d3d-4f0a-a9aa-c882f971344f'::UUID], 'Cinéma Pathé', 'Venez voir le dernier film Marvel !', ARRAY['839c7377-1c65-41be-ba52-e88db7cede09'::UUID, '5a5fe3b3-2970-4e72-b902-545944bbd1c4'::UUID, 'f6eaf90f-7d3d-4f0a-a9aa-c882f971344f'::UUID], ARRAY[]::UUID[], false),
        (uuid_generate_v4(), '839c7377-1c65-41be-ba52-e88db7cede09'::UUID, 'Diner entre Amis', NOW(), NOW() + INTERVAL '12 days', ARRAY['839c7377-1c65-41be-ba52-e88db7cede09'::UUID, '13cf533b-0b7d-4b7a-a37a-ddb201d2962b'::UUID], 'Restaurant Le Jardin', 'Diner gastronomique entre amis', ARRAY['839c7377-1c65-41be-ba52-e88db7cede09'::UUID, '13cf533b-0b7d-4b7a-a37a-ddb201d2962b'::UUID], ARRAY[]::UUID[], false),
        (uuid_generate_v4(), '839c7377-1c65-41be-ba52-e88db7cede09'::UUID, 'Réunion Privée', NOW(), NOW() + INTERVAL '7 days', ARRAY['839c7377-1c65-41be-ba52-e88db7cede09'::UUID, 'f6eaf90f-7d3d-4f0a-a9aa-c882f971344f'::UUID], 'Bureau d''Alice', 'Réunion privée de travail', ARRAY[]::UUID[], ARRAY['839c7377-1c65-41be-ba52-e88db7cede09'::UUID, 'f6eaf90f-7d3d-4f0a-a9aa-c882f971344f'::UUID], true);
    
    -- Insertion des événements de Bob (6 événements - 4 publics, 2 privés)
    INSERT INTO Events (id, ownerId, title, creationDate, date, participantIds, location, body, publicParticipantIds, privateParticipantIds, isPrivate) VALUES 
        (uuid_generate_v4(), '5a5fe3b3-2970-4e72-b902-545944bbd1c4'::UUID, 'Match de Football', NOW(), NOW() + INTERVAL '3 days', ARRAY['5a5fe3b3-2970-4e72-b902-545944bbd1c4'::UUID, '3c916a64-aaeb-49ca-b3d4-cc4d0994ffae'::UUID], 'Stade Municipal', 'Match amical entre amis', ARRAY['5a5fe3b3-2970-4e72-b902-545944bbd1c4'::UUID, '3c916a64-aaeb-49ca-b3d4-cc4d0994ffae'::UUID], ARRAY[]::UUID[], false),
        (uuid_generate_v4(), '5a5fe3b3-2970-4e72-b902-545944bbd1c4'::UUID, 'Soiree Jeux de Societe', NOW(), NOW() + INTERVAL '8 days', ARRAY['5a5fe3b3-2970-4e72-b902-545944bbd1c4'::UUID, 'ec4af15d-85cb-436e-88b6-559afb867152'::UUID], 'Chez Bob', 'Soiree jeux de societe et pizza', ARRAY['5a5fe3b3-2970-4e72-b902-545944bbd1c4'::UUID, 'ec4af15d-85cb-436e-88b6-559afb867152'::UUID], ARRAY[]::UUID[], false),
        (uuid_generate_v4(), '5a5fe3b3-2970-4e72-b902-545944bbd1c4'::UUID, 'Concert Rock', NOW(), NOW() + INTERVAL '15 days', ARRAY['5a5fe3b3-2970-4e72-b902-545944bbd1c4'::UUID, '839c7377-1c65-41be-ba52-e88db7cede09'::UUID, '3c916a64-aaeb-49ca-b3d4-cc4d0994ffae'::UUID], 'Salle de Concert', 'Concert de rock en plein air', ARRAY['5a5fe3b3-2970-4e72-b902-545944bbd1c4'::UUID, '839c7377-1c65-41be-ba52-e88db7cede09'::UUID, '3c916a64-aaeb-49ca-b3d4-cc4d0994ffae'::UUID], ARRAY[]::UUID[], false),
        (uuid_generate_v4(), '5a5fe3b3-2970-4e72-b902-545944bbd1c4'::UUID, 'Randonnee Montagne', NOW(), NOW() + INTERVAL '20 days', ARRAY['5a5fe3b3-2970-4e72-b902-545944bbd1c4'::UUID, 'ec4af15d-85cb-436e-88b6-559afb867152'::UUID, '94dbbbb6-3352-4fcf-b0fa-5e881db2b763'::UUID], 'Parc National', 'Randonnee en montagne avec vue panoramique', ARRAY['5a5fe3b3-2970-4e72-b902-545944bbd1c4'::UUID, 'ec4af15d-85cb-436e-88b6-559afb867152'::UUID, '94dbbbb6-3352-4fcf-b0fa-5e881db2b763'::UUID], ARRAY[]::UUID[], false),
        (uuid_generate_v4(), '5a5fe3b3-2970-4e72-b902-545944bbd1c4'::UUID, 'BBQ d''Ete', NOW(), NOW() + INTERVAL '25 days', ARRAY['5a5fe3b3-2970-4e72-b902-545944bbd1c4'::UUID, '3c916a64-aaeb-49ca-b3d4-cc4d0994ffae'::UUID, 'ec4af15d-85cb-436e-88b6-559afb867152'::UUID], 'Jardin de Bob', 'Barbecue d''ete avec tous les amis', ARRAY['5a5fe3b3-2970-4e72-b902-545944bbd1c4'::UUID, '3c916a64-aaeb-49ca-b3d4-cc4d0994ffae'::UUID, 'ec4af15d-85cb-436e-88b6-559afb867152'::UUID], ARRAY[]::UUID[], false),
        (uuid_generate_v4(), '5a5fe3b3-2970-4e72-b902-545944bbd1c4'::UUID, 'Entretien Privé', NOW(), NOW() + INTERVAL '10 days', ARRAY['5a5fe3b3-2970-4e72-b902-545944bbd1c4'::UUID, '94dbbbb6-3352-4fcf-b0fa-5e881db2b763'::UUID], 'Café Privé', 'Entretien confidentiel', ARRAY[]::UUID[], ARRAY['5a5fe3b3-2970-4e72-b902-545944bbd1c4'::UUID, '94dbbbb6-3352-4fcf-b0fa-5e881db2b763'::UUID], true);
    
    -- Insertion d'un groupe
    INSERT INTO Groups (id, ownerId, name, memberIds) VALUES 
        (uuid_generate_v4(), '839c7377-1c65-41be-ba52-e88db7cede09'::UUID, 'Les Amis du Cinéma', ARRAY['839c7377-1c65-41be-ba52-e88db7cede09'::UUID, '5a5fe3b3-2970-4e72-b902-545944bbd1c4'::UUID, 'f6eaf90f-7d3d-4f0a-a9aa-c882f971344f'::UUID]);
