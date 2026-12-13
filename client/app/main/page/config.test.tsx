import { afterEach, beforeAll, beforeEach, describe, expect, it, Mock, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { setupServer } from 'msw/node'
import * as utils from '../../../testUtils'
import { http, HttpResponse } from 'msw'
import userEvent from '@testing-library/user-event';
import { PageConfigButton } from './config'
import { IPage } from '../../mySchemas'


const openBtnId = 'pageConfigBtn'

describe('Page Conifg component', () => {
    const mockServer = setupServer()
    const user = userEvent.setup();
    const testId = 'kljaeohweljweljewr'
    const testPage: IPage = {
        _id: testId,
        name: 'aweoanev',
        bookId: 'bookId',
        gridConfig: {
            cols: 10,
            containerPadding: [10, 10],
            margin: [10, 10],
            rowHeight: 100
        },
        dropConfig: {
            enabled: true
        },
        resizeConfig: {
            enabled: true,
        },
        layout: []
    }
        
    beforeAll(() => {
        mockServer.listen({onUnhandledFrame: 'error'})
        utils.pages.upsert(testPage)
        utils.pages.select(testId)
    })


    beforeEach(() => {
        render(<PageConfigButton />)
    })

    afterEach(() => {
        mockServer.resetHandlers()
    })
    
    it('should have modal closed by default', async() => {
        expect(screen.queryByText('Page Config')).toBeNull()
    })

    describe('on open', () => {
        beforeEach(async() => {
            const btn = await screen.findByTestId(openBtnId)
            await user.click(btn)
        })

        it('should show the modal', async() => {
            await waitFor(() => expect(screen.queryByText('Page Config')).not.toBeNull())
        })

        describe('Cancel button', () => {
            it('should close the modal', async() => {
                const cancelBtn = await screen.findByText('Cancel')
                await user.click(cancelBtn)
                await waitFor(() => expect(screen.queryByText('Page Config')).toBeNull())
            })
        })

        describe('Save button', () => {

            it('should be disabled if form is NOT valid', async() => {
                const input = await screen.findByPlaceholderText<HTMLInputElement>('Enter Name')
                await user.clear(input)
                await user.type(input, 'aa')
                const saveBtn = await screen.findByText<HTMLButtonElement>('Save')
                await waitFor(() => expect(saveBtn.disabled).toEqual(true))
            })

            it('should be enabled if form is valid', async() => {
                const input = await screen.findByPlaceholderText<HTMLInputElement>('Enter Name')
                await user.clear(input)
                await user.type(input, 'aaaaaaa')
                const saveBtn = await screen.findByText<HTMLButtonElement>('Save')
                await waitFor(() => expect(saveBtn.disabled).toEqual(false))
            })


            describe('click', () => {
                const newName = 'qwpoeiruty'
                let mySpy: Mock
                beforeEach(async() => {
                    mySpy = vi.fn()
                    mockServer.use(http.put('/api/pages', async({request}) => {
                        const data = await request.json()
                        mySpy(data)
                        return HttpResponse.json(data)
                    }))
                    const input = await screen.findByPlaceholderText<HTMLInputElement>('Enter Name')
                    await user.clear(input)
                    await user.type(input, newName)
                    const saveBtn = await screen.findByText<HTMLButtonElement>('Save')
                    await user.click(saveBtn)
                    await waitFor(() => expect(mySpy).toHaveBeenCalled())
                })

                it('should send form data', async() => {
                    expect(mySpy).toHaveBeenCalledWith({...testPage, name: newName})
                })
    
                it('should close the modal', async() => {
                    await waitFor(() => expect(screen.queryByText('Page Config')).toBeNull())
                })
            })
        })
    })
})
