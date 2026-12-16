import * as React from 'react'
import { Redirect } from 'react-router-dom'
import FormGroup from 'reactstrap/lib/FormGroup'
import Col from 'reactstrap/lib/Col'
import FormFeedback from 'reactstrap/lib/FormFeedback'
import Button from 'reactstrap/lib/Button'

import { SubmitHandler, useForm } from 'react-hook-form'
import { hasErorrs, MyInput } from '../main/utils'
import { IRegisterUserInput, RegisterUserInputResolver } from '../mySchemas'
import { myNotifActions } from '../../data/notifications/actions'
import { createUser } from '../../data/auth/actions'

interface Props {}

export const RegisterPage: React.FunctionComponent<Props> = (props: Props) => {
    const [registerSuccess, setRegisterSuccess] = React.useState(false)
    const {register, handleSubmit, formState: { errors, isDirty }} = useForm<IRegisterUserInput>({
        mode: 'onChange',
        resolver: RegisterUserInputResolver,
        reValidateMode: 'onChange',
        defaultValues: {name: '', email: '', password: ''}
    })

    const tryRegister: SubmitHandler<IRegisterUserInput> = async(data) => {
        try {
            await createUser({name: data.name, email: data.email, password: data.password})
            myNotifActions.notify('success', 'Register Successful')
            setRegisterSuccess(true)
        }
        catch(err: any) {
            myNotifActions.error(err.response?.data || err.message || err)
        }
    }

    if (registerSuccess) {
        return <Redirect to='/login' />
    }

    return <form onSubmit={handleSubmit(tryRegister)}>
        <FormGroup><Col xs={{ size: 6, offset: 3 }}>
        <FormGroup>
            <Col sm={2}>
                User Name
            </Col>
            <Col sm={10}>
                <MyInput
                    register={() => register('name')}
                    invalid={!!errors.name}
                    placeholder='User Name' />
                <FormFeedback>{errors.name?.message}</FormFeedback>
            </Col>
        </FormGroup>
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
                    Submit
                </Button>
            </Col>
        </FormGroup>
        </Col></FormGroup>
    </form>
}
