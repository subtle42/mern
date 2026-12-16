import * as React from 'react'
import { Redirect } from 'react-router-dom'
import FormGroup from 'reactstrap/lib/FormGroup'
import Col from 'reactstrap/lib/Col'
import FormFeedback from 'reactstrap/lib/FormFeedback'
import Button from 'reactstrap/lib/Button'

import { SubmitHandler, useForm } from 'react-hook-form'
import { hasErorrs, MyInput } from '../main/utils'
import { ILocalAuthInput, LocalAuthInputResolver } from '../mySchemas'
import { myNotifActions } from '../../data/notifications/actions'
import { localLogin } from '../../data/auth/actions'

interface Props {}

export const LoginPage: React.FunctionComponent<Props> = (props: Props) => {
    const [loginSuccess, setLoginSuccess] = React.useState(false)
    const {register, handleSubmit, formState: { errors, isDirty }} = useForm<ILocalAuthInput>({
        mode: 'onChange',
        resolver: LocalAuthInputResolver,
        reValidateMode: 'onChange',
        defaultValues: {email: '', password: ''}
    })

    const tryLogin: SubmitHandler<ILocalAuthInput> = async(data) => {
        try {
            await localLogin(data.email, data.password)
            setLoginSuccess(true)
        }
        catch(err: any) {
            myNotifActions.error(err.response?.data || err.message || err)
        }
    }

    // const openPopup = () => {
    //     const width = 600
    //     const height = 600
    //     const left = (window.innerWidth / 2) - (width / 2)
    //     const top = (window.innerHeight / 2) - (height / 2)

    //     let popup: Window
    //     myAuthActions.waitFor3rdPartyAuth(() => {
    //         popup.close()
    //         setLoginSuccess(true)
    //     })
    //     .then(socketId => popup = window.open(`/auth/google?socketId=${socketId}`, '',
    //         `toolbar=no, location=no, directories=no, status=no, menubar=no,
    //         scrollbars=no, resizable=no, copyhistory=no, width=${width},
    //         height=${height}, top=${top}, left=${left}`
    //     ) as Window)
    //     .catch(err => myNotifActions.error(err))
    // }

    if (loginSuccess) {
        return <Redirect to='main'/>
    }

    return <form onSubmit={handleSubmit(tryLogin)}>
        <FormGroup><Col xs={{ size: 6, offset: 3 }}>
        <FormGroup>
            <Col sm={2}>
                Email
            </Col>
            <Col sm={10}>
                <MyInput
                    type='email'
                    register={() => register('email')}
                    invalid={!!errors.email}
                    placeholder='Email' />
                <FormFeedback>{errors.email?.message}</FormFeedback>
            </Col>
        </FormGroup>
        <FormGroup>
            <Col sm={2}>
                Password
            </Col>
            <Col sm={10}>
                <MyInput
                    type='password'
                    register={() => register('password')}
                    invalid={!!errors.password}
                    placeholder='Password' />
                <FormFeedback>{errors.password?.message}</FormFeedback>
            </Col>
        </FormGroup>
        <FormGroup>
        <Col sm={{ size: 10, offset: 2 }}>
            <Button disabled={!isDirty || hasErorrs(errors)}
                className='pull-right'
                type='submit'>
                Sign in
            </Button>
            {/* <a onClick={() => openPopup()}>
                Google+
            </a> */}
        </Col>
        </FormGroup>
        </Col></FormGroup>
    </form>
}
