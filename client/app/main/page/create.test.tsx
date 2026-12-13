import { CreatePageButton } from './create'
import { afterEach, beforeAll, beforeEach, describe, expect, it, Mock, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { setupServer } from 'msw/node'
import { setSelectedBook } from '../../../testUtils'
import { http, HttpResponse } from 'msw'
import userEvent from '@testing-library/user-event';


const createBtnId = 'addPageBtn'
const modalId = 'addPageModal'
const bookId = 'iwelijawelkna'


describe('Page Add component', () => {
    const mockServer = setupServer()
    const user = userEvent.setup();
        
    beforeAll(() => mockServer.listen({onUnhandledFrame: 'error'}))

    beforeEach(() => {
        setSelectedBook(bookId)
        render(<CreatePageButton />)
    })

    afterEach(() => {
        mockServer.resetHandlers()
    })

    it('should have the modal hidden', async() => {
        const modal = await screen.queryByTestId(modalId)
        expect(modal).not.toBeTruthy()
    })

    it('should open the modal on click', async() => {
        const btn = await screen.findByTestId(createBtnId)
        fireEvent.click(btn)
        const modal = await screen.queryByTestId(modalId)
        expect(modal).toBeTruthy()
    })

    describe('modal actions', () => {
        beforeEach(async() => {
            const btn = await screen.findByTestId(createBtnId)
            fireEvent.click(btn)
        })

        it('should close the modal when user clicks the cancel button', async() => {
            const cancelBtn = await screen.findByText('Cancel')
            fireEvent.click(cancelBtn)
            await waitFor(() => expect(screen.queryByTestId(modalId)).toBeNull())
        })

        it('should have the create button disabled by default', async() => {
            const createBtn = await screen.findByText<HTMLButtonElement>('Create')
            expect(createBtn.disabled).to.equal(true)
        })

        it('should keep the create button disabled if input NOT valid', async() => {
            const input = await screen.findByPlaceholderText('Enter Name')
            fireEvent.change(input, {target: {value: 'aa'}})
            const createBtn = await screen.findByText<HTMLButtonElement>('Create')
            expect(createBtn.disabled).to.equal(true)
        })

        it('should enable the create button if input is valid', async() => {
            const input = await screen.findByPlaceholderText('Enter Name')
            fireEvent.change(input, {target: {value: 'aaaaaaa'}})
            const createBtn = await screen.findByText<HTMLButtonElement>('Create')
            expect(createBtn.disabled).to.equal(false)
        })

        describe('on success', () => {
            const pageName = 'aoiwevalwe'
            let mySpy: Mock
            beforeEach(async() => {
                mySpy = vi.fn()
                mockServer.use(http.post('/api/pages', async({request}) => {
                    const data = await request.json()
                    mySpy(data)
                    return new HttpResponse('')
                }))
                const input = await screen.findByPlaceholderText<HTMLInputElement>('Enter Name')
                await user.type(input, pageName)
                const createBtn = await screen.findByText<HTMLButtonElement>('Create')
                await user.click(createBtn)
                await waitFor(() => expect(mySpy).toHaveBeenCalled())
            })

            
            it('should send a REST call', async() => {
                expect(mySpy).toHaveBeenCalledWith({bookId, name: pageName})
            })

            it('should close the modal on success', async() => {
                await waitFor(() => expect(screen.queryByTestId(modalId)).toBeNull())
            })
        })
    })
})
