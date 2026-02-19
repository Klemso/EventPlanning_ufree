import { IChat } from '@models/chat';
import { IEvent } from '@models/event';
import { IMessage } from '@models/message';
import { IRequest } from '@models/request';
import { IUser } from '@models/user';
import { Request } from 'express';
import * as core from "express-serve-static-core";

declare global {
    namespace Express {
        interface Request {
            user?: {
                userId: string;
                email: string;
            };
        }
    }
}

export type RequestWithBody<T> = Omit<
  Request<core.ParamsDictionary, any, any, core.Query>,
  'body'
> & { body: T };

export type RegisterRequest = RequestWithBody<IUser>;

export type LoginRequest = RequestWithBody<{
  email: string;
  password: string;
}>;

export type PatchUserRequest = RequestWithBody<Partial<IUser>>;

export type RequestRequest = RequestWithBody<Partial<IRequest>>


export type AuthenticatedRequest = Request & {
    user: {
        userId: string;
        email: string;
    };
};

export type AuthenticatedRequestWithBody<T> = Omit<
  Request<core.ParamsDictionary, any, any, core.Query>,
  'body'
> & { body: T } 
  & { user: { userId: string;  email: string; };
};
export type AuthenticatedEventsDateRequest = AuthenticatedRequestWithBody<{
    startDate: string;
    endDate: string;
}>;

export type AuthenticatedEventRequest = AuthenticatedRequestWithBody<{
    eventId: string;  // Requis
} & Partial<Omit<IEvent, 'id' | 'image'>> & {
    image?: string;   // pas bien ca, on triche le typage, à revoir avec rachid
}>;

export type AuthenticatedEventPostRequest = AuthenticatedRequestWithBody<{
    title: string;
    date: string;
    location: string;    
} & Partial<Omit<IEvent, 'title' | 'date' | 'location' | 'image'>> & {
    image?: string;   // pas bien ca, on triche le typage, à revoir avec rachid
}>;

export type AuthenticatedPatchMessageRequest = AuthenticatedRequestWithBody<Partial<Omit<IChat, "id"| "eventId">>>;



export type AuthenticatedPostMessageRequest = AuthenticatedRequestWithBody<IMessage>;

export type AuthenticatedRequestsRequest = AuthenticatedRequestWithBody<Partial<Omit<IRequest, 'senderId'>>>;

export type AuthenticatedMyReceivedRequestsRequest = AuthenticatedRequestWithBody<Partial<Omit<IRequest, 'receiverId'>>>;

export type AuthenticatedChatRequest = AuthenticatedRequestWithBody<Partial<IChat>>;