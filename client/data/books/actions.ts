import axios from 'axios'
import { store } from '../store'
import { IBook } from '@mern/server/api/book/model'
import { joinRoom } from '../socket'
import { bookCmds } from './reducer'
import { myNotifActions } from '../notifications/actions'
import { selectPage } from '../pages/actions'


export const selectBook = async(id: string) => {
    store.dispatch(bookCmds.select(id))
    joinRoom('pages', id)
    await waitForNewPages()
    const current = store.getState().pages.list
    if (current.length === 0) return
    selectPage(current[0]._id as string)
}

const waitForNewPages = (): Promise<void> => {
    const current = store.getState().pages.list
    return new Promise((resolve) => {
        const unsubcribe = store.subscribe(() => {
            const newList = store.getState().pages.list
            if (current === newList) return
            unsubcribe()
            resolve()
        })
    })
}


export const createBook = async(name: string) => {
    return runAction(axios.post<string>(`/api/books`, { name }))
    .then(res => res.data)
}

export const deleteBook = async(id: string) => {
    await runAction(axios.delete<void>(`/api/books/${id}`))
    .then(res => res.data)
}

export const updateBook = (book: IBook) => {
    return runAction(axios.put<void>(`/api/books`, book))
    .then(res => res.data)
}

const runAction = <T>(prom: Promise<T>) => {
    return prom.catch((err: Error) => {
        myNotifActions.error(err.message)
        return Promise.reject(err)
    })
}