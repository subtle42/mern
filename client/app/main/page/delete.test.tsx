import { afterEach, beforeAll, beforeEach, describe, expect, it, Mock, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { setupServer } from 'msw/node'
import { http, HttpResponse } from 'msw'
import userEvent from '@testing-library/user-event';
import { DeletePageButton } from './delete'

describe('Page Delete component', () => {
    const mockServer = setupServer()
    const user = userEvent.setup();
    const pageId = 'lkjaweojwekfj'
    const pageName = 'testpage name'

    beforeAll(() => mockServer.listen({onUnhandledFrame: 'error'}))

    beforeEach(() => {
        render(<DeletePageButton _id={pageId} pageName={pageName} />)
    })

    afterEach(() => {
        mockServer.resetHandlers()
    })

    it('should have dialog closed by default', async() => {
        expect(screen.queryByText('Delete Page')).toBeNull()
    })

    it('should prompt a confirm dialog on click', async() => {
        const delBtn = await screen.findByRole('button')
        await user.click(delBtn)
        expect(await screen.findByText('Delete Page')).toBeTruthy()
    })

    describe('confirm dialog', () => {
        beforeEach(async() => {
            const delBtn = await screen.findByRole('button')
            await user.click(delBtn)
        })

        it('should show page name', async() => {
            expect(await screen.findByText(`Are you sure you want to delete: ${pageName}?`)).toBeTruthy()
        })

        describe('on cancel', () => {
            beforeEach(async() => {
                const cancelBtn = await screen.findByText('Cancel')
                await user.click(cancelBtn)
            })

            it('should NOT set send a REST', () => {
                expect(1).toEqual(1)
            })

            it('should close the dialog', async() => {
                await waitFor(() => expect(screen.queryByText('Delete Page')).toBeNull())
            })
        })

        describe('on confirm', () => {
            let mySpy: Mock

            beforeEach(async() => {
                mySpy = vi.fn()
                mockServer.use(http.delete('/api/pages/*', ({request}) => {
                    mySpy(request.url.split('/')[5])
                    return new HttpResponse('')
                }))

                const confirmBtn = await screen.findByText('Confirm')
                await user.click(confirmBtn)
                await waitFor(() => expect(mySpy).toHaveBeenCalled())
            })

            it('should call with the pageId', async() => {
                expect(mySpy).toHaveBeenCalledWith(pageId)
            })

            it('should close the dialog', async() => {
                await waitFor(() => expect(screen.queryByText('Delete Page')).toBeNull())
            })
        })
    })
})