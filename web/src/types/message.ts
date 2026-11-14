type Typed<Base, Type extends string> = { type: Type; payload: Base }

export interface UserInfo {
    id: string
    name: string
    owner: boolean
    you: boolean
}

export interface RoomInfo {
    id: string
    users: UserInfo[]
}

export interface ErrorMessage {
    message: string
}

export type Room = Typed<RoomInfo, 'room'>
export type Error = Typed<ErrorMessage, 'error'>
export type Pong = Typed<Record<string, never>, 'pong'>

export type Create = Typed<{ id: string; username: string }, 'create'>
export type Join = Typed<{ id: string; username: string }, 'join'>
export type Ping = Typed<Record<string, never>, 'ping'>

export type IncomingMessage = Room | Error | Pong
export type OutgoingMessage = Create | Join | Ping