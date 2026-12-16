import * as React from 'react'
import Button from 'reactstrap/lib/Button'
import ListGroup from 'reactstrap/lib/ListGroup'
import ListGroupItem from 'reactstrap/lib/ListGroupItem'
import Row from 'reactstrap/lib/Row'
import Col from 'reactstrap/lib/Col'
import ModalHeader from 'reactstrap/lib/ModalHeader'
import ModalBody from 'reactstrap/lib/ModalBody'
import FormGroup from 'reactstrap/lib/FormGroup'
import Label from 'reactstrap/lib/Label'
import ModalFooter from 'reactstrap/lib/ModalFooter'
import FormFeedback from 'reactstrap/lib/FormFeedback'
import { SubmitHandler, useForm } from 'react-hook-form'

import { ColumnNameField } from './columnName'
import { ColumnTypeDropdown } from './columnType'
import { myNotifActions } from '../../../../data/notifications/actions'
import { updateSource } from '../../../../data/sources/actions'
import { ISource, SourceResolver } from '../../../mySchemas'
import { hasErorrs, MyInput } from '../../utils'

interface Props {
    source: ISource
    onDone: () => void
}

type ColumnField = 'name' | 'type'

const getColumnColor = (type: string): string => {
    if (type === 'number') {
        return 'info'
    } else if (type === 'group') {
        return 'success'
    } else if (type === 'datetime') {
        return 'warning'
    }
    return ''
}

export const SourceDetails: React.FunctionComponent<Props> = (props: Props) => {
    const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<ISource>({
        mode: 'onChange',
        reValidateMode: 'onChange',
        resolver: SourceResolver,
        defaultValues: props.source,
    })
    const columns = watch('columns') || []

    const save: SubmitHandler<ISource> = async (data) => {
        const tmp = { ...props.source, ...data }
        try {
            await updateSource(tmp)
            myNotifActions.success(`Updated source: ${tmp.title}`)
            props.onDone()
        } catch (err: any) {
            myNotifActions.error(err.message)
        }
    }

    const updateColumn = (index: number, field: ColumnField, value: string) => {
        setValue(`columns.${index}.${field}` as any, value, {
            shouldDirty: true,
            shouldValidate: true,
        })
    }

    const renderColumns = (): React.JSX.Element => {
        return <ListGroup style={{ height: 300, overflowY: 'auto' }}>
            {columns.map((col, index) => {
                return <ListGroupItem
                    color={getColumnColor(col.type)}
                    key={col.ref ?? index}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <ColumnNameField name={col.name}
                            update={newName => updateColumn(index, 'name', newName)} />
                        <ColumnTypeDropdown
                            selectType={type => updateColumn(index, 'type', type)}
                            type={col.type} />
                    </div>
                </ListGroupItem>
            })}
        </ListGroup>
    }

    const getBody = (): React.JSX.Element => {
        return <ModalBody>
            <FormGroup row>
                <Label xs={3}>Title:</Label>
                <Col xs={9}>
                    <MyInput
                        register={() => register('title')}
                        invalid={!!errors.title} />
                    <FormFeedback>{errors.title?.message}</FormFeedback>
                </Col>
            </FormGroup>
            <FormGroup row>
                <Label for='isPublic' xs={3}>
                    Is Public:
                </Label>
                <Col xs={9}>
                    <FormGroup switch>
                        <MyInput id='isPublic'
                            type='switch'
                            register={() => register('isPublic')} />
                    </FormGroup>
                </Col>
            </FormGroup>
            <Row>
                <Col xs={12}>
                    {renderColumns()}
                </Col>
            </Row>
        </ModalBody>
    }

    const getFooter = (): React.JSX.Element => {
        return <ModalFooter>
            <Button type='submit'
                color='primary'
                disabled={hasErorrs(errors)}>
                Save
            </Button>
            <Button color='secondary'
                onClick={() => props.onDone()}>
                Cancel
            </Button>
        </ModalFooter>
    }

    return <div>
        <ModalHeader>Edit Source</ModalHeader>
        <form onSubmit={handleSubmit(save)}>
            {getBody()}
            {getFooter()}
        </form>
    </div>
}
