import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, Mock, vi } from 'vitest'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { setupServer } from 'msw/node'
import { http, HttpResponse } from 'msw'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Switch } from 'react-router-dom'
import { LoginPage } from './login'

// avoid opening a real websocket after a successful login
vi.mock('../../data/socket', () => ({
    connnect: vi.fn(),
    disconnect: vi.fn(),
    getWebsocket: vi.fn(),
    joinRoom: vi.fn(),
}))

const mainPageText = 'Main Page'

describe('Login component', () => {
    const mockServer = setupServer()
    const user = userEvent.setup()

    beforeAll(() => {
        mockServer.listen({onUnhandledFrame: 'error'})
    })

    afterAll(() => {
        mockServer.close()
    })

    beforeEach(() => {
        render(<MemoryRouter initialEntries={['/login']}>
            <Switch>
                <Route path='/login'><LoginPage /></Route>
                <Route path='/main'><div>{mainPageText}</div></Route>
            </Switch>
        </MemoryRouter>)
    })

    afterEach(() => {
        mockServer.resetHandlers()
        cleanup()
    })

    const fillForm = async(email: string, password: string) => {
        const emailInput = await screen.findByPlaceholderText<HTMLInputElement>('Email')
        const passwordInput = await screen.findByPlaceholderText<HTMLInputElement>('Password')
        await user.clear(emailInput)
        await user.type(emailInput, email)
        await user.clear(passwordInput)
        await user.type(passwordInput, password)
    }

    it('should have email and password inputs', async() => {
        expect(await screen.findByPlaceholderText('Email')).not.toBeNull()
        expect(await screen.findByPlaceholderText('Password')).not.toBeNull()
    })

    describe('Sign in button', () => {
        it('should be disabled by default', async() => {
            const btn = await screen.findByText<HTMLButtonElement>('Sign in')
            expect(btn.disabled).toEqual(true)
        })

        it('should be disabled if email is NOT valid', async() => {
            await fillForm('notAnEmail', 'validPassword')
            const btn = await screen.findByText<HTMLButtonElement>('Sign in')
            await waitFor(() => expect(btn.disabled).toEqual(true))
        })

        it('should be disabled if password is NOT valid', async() => {
            await fillForm('test@test.com', 'aa')
            const btn = await screen.findByText<HTMLButtonElement>('Sign in')
            await waitFor(() => expect(btn.disabled).toEqual(true))
        })

        it('should be enabled if form is valid', async() => {
            await fillForm('test@test.com', 'validPassword')
            const btn = await screen.findByText<HTMLButtonElement>('Sign in')
            await waitFor(() => expect(btn.disabled).toEqual(false))
        })

        describe('click', () => {
            const email = 'qwpoeiruty@test.com'
            const password = 'wiejrvkrgjio'
            let loginSpy: Mock

            beforeEach(() => {
                loginSpy = vi.fn()
            })

            describe('on success', () => {
                beforeEach(async() => {
                    mockServer.use(
                        http.post('/api/auth/local', async({request}) => {
                            loginSpy(await request.json())
                            return HttpResponse.json({token: 'myToken'})
                        }),
                        http.get('/api/user/me', () => HttpResponse.json({
                            _id: 'userId', name: 'name', role: 'user', provider: 'local'
                        })),
                    )
                    await fillForm(email, password)
                    await user.click(await screen.findByText('Sign in'))
                    await waitFor(() => expect(loginSpy).toHaveBeenCalled())
                })

                it('should send form data', async() => {
                    expect(loginSpy).toHaveBeenCalledWith({email, password})
                })

                it('should redirect to main', async() => {
                    expect(await screen.findByText(mainPageText)).not.toBeNull()
                })
            })

            describe('on failure', () => {
                beforeEach(async() => {
                    vi.spyOn(console, 'error').mockImplementation(() => {})
                    mockServer.use(http.post('/api/auth/local', async({request}) => {
                        loginSpy(await request.json())
                        return HttpResponse.text('Invalid credentials', {status: 401})
                    }))
                    await fillForm(email, password)
                    await user.click(await screen.findByText('Sign in'))
                    await waitFor(() => expect(loginSpy).toHaveBeenCalled())
                })

                afterEach(() => {
                    vi.restoreAllMocks()
                })

                it('should report the error', async() => {
                    await waitFor(() => expect(console.error).toHaveBeenCalledWith('Invalid credentials'))
                })

                it('should NOT redirect', async() => {
                    expect(screen.queryByText(mainPageText)).toBeNull()
                    expect(screen.queryByText('Sign in')).not.toBeNull()
                })
            })
        })
    })
})
