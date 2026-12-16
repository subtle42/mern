import * as React from 'react'
import FontAwesome from 'react-fontawesome'
import InputGroup from 'reactstrap/lib/InputGroup'
import InputGroupText from 'reactstrap/lib/InputGroupText'
import Button from 'reactstrap/lib/Button'
import FormFeedback from 'reactstrap/lib/FormFeedback'
import { SubmitHandler, useForm } from 'react-hook-form'

import { MyInput } from '../../utils'

interface Props {
    name: string
    update: (name: string) => void
}

interface ColumnNameForm {
    name: string
}

export const ColumnNameField: React.FunctionComponent<Props> = (props: Props) => {
    const [isEditMode, setEditMode] = React.useState(false)
    const { register, handleSubmit, reset, formState: { errors, isValid } } = useForm<ColumnNameForm>({
        mode: 'onChange',
        reValidateMode: 'onChange',
        defaultValues: { name: props.name }
    })

    const startEdit = () => {
        reset({ name: props.name })
        setEditMode(true)
    }

    const save: SubmitHandler<ColumnNameForm> = (data) => {
        props.update(data.name)
        setEditMode(false)
    }

    return <div>
        <span hidden={isEditMode}>
            {props.name}
            <FontAwesome name='edit'
                style={{ paddingLeft: 10, cursor: 'pointer' }}
                onClick={startEdit} />
        </span>
        <InputGroup hidden={!isEditMode}>
            <InputGroupText addonType='prepend'>
                <Button color='primary' type='button'
                    disabled={!isValid}
                    onClick={handleSubmit(save)}>
                    Done
                </Button>
            </InputGroupText>
            <MyInput type='text'
                style={{ width: 250 }}
                invalid={!!errors.name}
                register={() => register('name', {
                    required: 'Required',
                    maxLength: { value: 30, message: 'Must be 30 characters or less' }
                })} />
            <FormFeedback>{errors.name?.message}</FormFeedback>
        </InputGroup>
    </div>
}
