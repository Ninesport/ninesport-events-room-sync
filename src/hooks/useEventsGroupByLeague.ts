import { useState } from "react"
import { SubscriptionMessageType, type IEvent, type IEventSubscription, type IEventsWithLeagueGroup, type IMarket } from "../types"

function addOrUpdateEvent(previous: IEvent, newEvent: IEventSubscription): IEvent {
    return {
        fixture: newEvent.fixture ?? previous.fixture,
        markets: newEvent.markets ?? previous.markets,
        livescore: newEvent.livescore ?? previous.livescore,
    }
}
function addOrUpdateMarkets(previous: IEvent, newEvent: IEventSubscription): IEvent {
    if (!previous.markets) {
        return {
            ...previous,
            markets: newEvent.markets,
        }
    }
    const updatedMarkets = previous.markets
    if (!newEvent.markets) {
        return previous
    }
    const newMarkets = newEvent.markets

    let found: boolean
    newMarkets.forEach(newMarket => {
        found = false
        for (let i = 0; i < updatedMarkets.length; i++) {
            const um = updatedMarkets[i]
            if (um.id === newMarket.id) {
                updatedMarkets[i] = newMarket
                found = true
                break
            }
        }
        if (!found) {
            updatedMarkets.push(newMarket)
        }
    })
    return {
        ...previous,
        markets: [...updatedMarkets],
    }
}

const useEventsGroupByLeague = (initState: IEventsWithLeagueGroup[], refetch: () => IEventsWithLeagueGroup[]) => {
    const [data, setData] = useState<IEventsWithLeagueGroup[]>(initState)
    const onEventSubscription = (msgs: IEventSubscription[]) => {
        setData(previous => {
            let newData = previous
            let goNext = true


            let shouldBreak: boolean
            let indexEl: number
            let indexEvent: number
            for (let i = 0; i++; i < msgs.length) {
                if (!goNext) {
                    break
                }
                const msg = msgs[i]
                switch (msg.type) {
                    case SubscriptionMessageType.reset:
                        newData = refetch()
                        goNext = false
                        break;
                    case SubscriptionMessageType.addOrUpdateEvents:
                        shouldBreak = false
                        indexEl = -1
                        indexEvent = -1
                        for (let i = 0; i < newData.length; i++) {
                            if (shouldBreak) {
                                break
                            }
                            const el = newData[i]
                            for (let j = 0; j < el.events.length; j++) {
                                const event = el.events[j]
                                if (event.fixture.id === msg.fixtureId) {
                                    shouldBreak = true
                                    indexEl = i
                                    indexEvent = j
                                    break
                                }
                            }
                        }
                        if (indexEl !== -1) {
                            newData[indexEl].events[indexEvent] = addOrUpdateEvent(newData[indexEl].events[indexEvent], msg)
                        } else {
                            // append one
                        }


                        break
                    case SubscriptionMessageType.addOrUpdateMarkets:
                        shouldBreak = false
                        indexEl = -1
                        indexEvent = -1
                        for (let i = 0; i < newData.length; i++) {
                            const el = newData[i]
                            for (let j = 0; j < el.events.length; j++) {
                                const event = el.events[j]
                                if (event.fixture.id === msg.fixtureId) {
                                    shouldBreak = true
                                    indexEl = i
                                    indexEvent = j
                                    break
                                }                                
                            }
                        }
                        if (indexEl !== -1) {
                            newData[indexEl].events[indexEvent] = addOrUpdateMarkets(newData[indexEl].events[indexEvent], msg)
                        }
                        break

                    case SubscriptionMessageType.updateLivescores:
                        if (!msg.livescore) {
                            break
                        }
                        for (let i = 0; i < newData.length; i++) {
                            const el = newData[i]
                            for (let j = 0; j < el.events.length; j++) {
                                const event = el.events[j]
                                if (event.fixture.id === msg.fixtureId) {
                                    newData[i].events[j].livescore = msg.livescore
                                    break
                                }                                
                            }
                        }
                        break
                    case SubscriptionMessageType.deleteEvents:
                        for (let i = 0; i < newData.length; i++) {
                            const el = newData[i]
                            for (let j = 0; j < el.events.length; j++) {
                                const event = el.events[j]
                                if (event.fixture.id === msg.fixtureId) {
                                    newData[i].events = newData[i].events.filter(e => e.fixture.id !== msg.fixtureId)
                                    break
                                }                                
                            }
                        }
                        break
                    case SubscriptionMessageType.deleteMarkets:
                        for (let i = 0; i < newData.length; i++) {
                            const el = newData[i]
                            for (let j = 0; j < el.events.length; j++) {
                                const event = el.events[j]
                                if (event.fixture.id === msg.fixtureId) {
                                    if (newData[i].events[j].markets) {
                                        newData[i].events[j].markets = newData[i].events[j].markets?.filter(previousMarket => !msg.markets?.find(m => m.id === previousMarket.id))
                                    }
                                    break
                                }                                
                            }
                        }
                        break
                    default:
                        break;
                }
            }

            return newData
        })
    }

    return {
        data,
        setData,
        onEventSubscription,

    }
}

export default useEventsGroupByLeague