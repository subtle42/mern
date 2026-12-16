import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, Mock, vi } from 'vitest'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { setupServer } from 'msw/node'
import { http, HttpResponse } from 'msw'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Switch } from 'react-router-dom'
import { RegisterPage } from './register'

// avoid opening a real websocket
vi.mock('../../data/socket', () => ({
    connnect: vi.fn(),
    disconnect: vi.fn(),
    getWebsocket: vi.fn(),
    joinRoom: vi.fn(),
}))

const loginPageText = 'Login Page'

describe('Register component', () => {
    const mockServer = setupServer()
    const user = userEvent.setup()

    beforeAll(() => {
        mockServer.listen({onUnhandledFrame: 'error'})
    })

    afterAll(() => {
        mockServer.close()
    })

    beforeEach(() => {
        render(<MemoryRouter initialEntries={['/register']}>
            <Switch>
                <Route path='/register'><RegisterPage /></Route>
                <Route path='/login'><div>{loginPageText}</div></Route>
            </Switch>
        </MemoryRouter>)
    })

    afterEach(() => {
        mockServer.resetHandlers()
        cleanup()
    })

    const fillForm = async(name: string, email: string, password: string) => {
        const nameInput = await screen.findByPlaceholderText<HTMLInputElement>('User Name')
        const emailInput = await screen.findByPlaceholderText<HTMLInputElement>('Email')
        const passwordInput = await screen.findByPlaceholderText<HTMLInputElement>('Password')
        await user.clear(nameInput)
        await user.type(nameInput, name)
        await user.clear(emailInput)
        await user.type(emailInput, email)
        await user.clear(passwordInput)
        await user.type(passwordInput, password)
    }

    it('should have name, email and password inputs', async() => {
        expect(await screen.findByPlaceholderText('User Name')).not.toBeNull()
        expect(await screen.findByPlaceholderText('Email')).not.toBeNull()
        expect(await screen.findByPlaceholderText('Password')).not.toBeNull()
    })

    describe('Submit button', () => {
        it('should be disabled by default', async() => {
            const btn = await screen.findByText<HTMLButtonElement>('Submit')
            expect(btn.disabled).toEqual(true)
        })

        it('should be disabled if name is NOT valid', async() => {
            await fillForm('aa', 'test@test.com', 'validPassword')
            const btn = await screen.findByText<HTMLButtonElement>('Submit')
            await waitFor(() => expect(btn.disabled).toEqual(true))
        })

        it('should be disabled if email is NOT valid', async() => {
            await fillForm('validName', 'notAnEmail', 'validPassword')
            const btn = await screen.findByText<HTMLButtonElement>('Submit')
            await waitFor(() => expect(btn.disabled).toEqual(true))
        })

        it('should be disabled if password is NOT valid', async() => {
            await fillForm('validName', 'test@test.com', 'aa')
            const btn = await screen.findByText<HTMLButtonElement>('Submit')
            await waitFor(() => expect(btn.disabled).toEqual(true))
        })

        it('should be enabled if form is valid', async() => {
            await fillForm('validName', 'test@test.com', 'validPassword')
            const btn = await screen.findByText<HTMLButtonElement>('Submit')
            await waitFor(() => expect(btn.disabled).toEqual(false))
        })

        describe('click', () => {
            const name = 'someUserName'
            const email = 'qwpoeiruty@test.com'
            const password = 'wiejrvkrgjio'
            let registerSpy: Mock

            beforeEach(() => {
                registerSpy = vi.fn()
            })

            describe('on success', () => {
                beforeEach(async() => {
                    mockServer.use(http.post('/api/user', async({request}) => {
                        registerSpy(await request.json())
                        return HttpResponse.json('userId')
                    }))
                    await fillForm(name, email, password)
                    await user.click(await screen.findByText('Submit'))
                    await waitFor(() => expect(registerSpy).toHaveBeenCalled())
                })

                it('should send form data', async() => {
                    expect(registerSpy).toHaveBeenCalledWith({name, email, password})
                })

                it('should redirect to login', async() => {
                    expect(await screen.findByText(loginPageText)).not.toBeNull()
                })
            })

            describe('on failure', () => {
                beforeEach(async() => {
                    vi.spyOn(console, 'error').mockImplementation(() => {})
                    mockServer.use(http.post('/api/user', async({request}) => {
                        registerSpy(await request.json())
                        return HttpResponse.text('Email already in use', {status: 400})
                    }))
                    await fillForm(name, email, password)
                    await user.click(await screen.findByText('Submit'))
                    await waitFor(() => expect(registerSpy).toHaveBeenCalled())
                })

                afterEach(() => {
                    vi.restoreAllMocks()
                })

                it('should report the error', async() => {
                    await waitFor(() => expect(console.error).toHaveBeenCalledWith('Email already in use'))
                })

                it('should NOT redirect', async() => {
                    expect(screen.queryByText(loginPageText)).toBeNull()
                    expect(screen.queryByText('Submit')).not.toBeNull()
                })
            })
        })
    })
})
