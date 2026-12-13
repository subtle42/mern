import { IBook, IPage } from "./app/mySchemas"
import { store } from "./data/store"


const addItemToStore = (namespace: string, item) => {
    store.dispatch({
        type: `${namespace}/addedOrChanged`,
        payload: [item]
    })
}

const setSelected = (namespace: string, payload: string) => {
    store.dispatch({
        type: `${namespace}/select`,
        payload
    })
}

export const setSelectedBook = (id: string) => {
    setSelected('books', id)
}

export const addBookToStore = (item: IBook) => {
    addItemToStore('books', item)
}

export const setUser = (item) => {
    store.dispatch({
        type: 'auth/set_user',
        payload: item,
    })
}

export const pages = {
    upsert: (page: IPage) => addItemToStore('pages', page),
    remove: (id: string) => console.warn(''),
    select: (id: string) => setSelected('pages', id)
}

export const waitATick = (wait?: number): Promise<void> => {
    return new Promise((resolve) => {
        setTimeout(() => resolve(), wait || 0)
    })
}

export const resetStore = () => {
    store.dispatch({
        type: 'RESET'
    })
}
