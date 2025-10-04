export interface IFixture {
    id: string
}

interface IBet {
    id: string
}

export interface IMarket {
    id: string
    bets: IBet[]
}

interface ILivescore {
    id: string
}

export interface IEvent {
    fixture: IFixture
    markets?: IMarket[]
    livescore?: ILivescore
}

export enum SubscriptionMessageType {
    reset = "reset",
    addOrUpdateEvents = "addOrUpdateEvents",
    addOrUpdateMarkets = "addOrUpdateMarkets",
    updateLivescores = "updateLivescores",
    deleteEvents = "deleteEvents",
    deleteMarkets = "deleteMarkets",
}

export interface IEventsWithLeagueGroup {
    leagueId: string
    eventsCount: number
    isClosed: boolean
    events: IEvent[]
}

export interface IEventSubscription {
    type: SubscriptionMessageType
    fixtureId: string
    fixture?: IFixture
    markets?: IMarket[]
    livescore?: ILivescore
}