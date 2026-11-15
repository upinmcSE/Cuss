type Typed<Base, Type extends string> = { type: Type; payload: Base }

export interface UserInfo{
    id: string
    name: string
    owner: boolean
    sharing: boolean
    you: boolean
}

export interface RoomInfo {
    id: string
    users: UserInfo[]
}

export interface ErrorMessage {
    message: string
}

export interface P2PSession {
    id: string
    peer: string
}

export interface P2PMessage<T> {
    sid: string
    value: T
}

export type Room = Typed<RoomInfo, 'room'>
export type Error = Typed<ErrorMessage, 'error'>
export type Pong = Typed<Record<string, never>, 'pong'>

export type Create = Typed<{ id: string; username: string }, 'create'>
export type Join = Typed<{ id: string; username: string }, 'join'>
export type Ping = Typed<Record<string, never>, 'ping'>


export type HostSession = Typed<P2PSession, 'hostsession'>
export type ClientSession = Typed<P2PSession, 'clientsession'>
export type HostOffer = Typed<P2PMessage<RTCSessionDescriptionInit>, 'hostoffer'>
export type ClientAnswer = Typed<P2PMessage<RTCSessionDescriptionInit>, 'clientanswer'>
export type HostICECandidate = Typed<P2PMessage<RTCIceCandidateInit>, 'hostice'>
export type ClientICECandidate = Typed<P2PMessage<RTCIceCandidateInit>, 'clientice'>

export type StartShare = Typed<Record<string, never>, 'share'>
export type EndShare = Typed<{ sid: string }, 'endshare'>
export type StopShare = Typed<Record<string, never>, 'stopshare'>

export type IncomingMessage = Room | Error | Pong | HostSession
    | ClientSession | HostOffer | ClientAnswer | HostICECandidate | ClientICECandidate | EndShare

    export type OutgoingMessage = Create | Join | Ping | StartShare
    | HostOffer | ClientAnswer | HostICECandidate | ClientICECandidate | StopShare