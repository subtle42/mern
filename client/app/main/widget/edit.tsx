import * as React from 'react'
import Row from 'reactstrap/lib/Row'
import Col from 'reactstrap/lib/Col'
import FormFeedback from 'reactstrap/lib/FormFeedback'
import Modal from 'reactstrap/lib/Modal'
import ModalHeader from 'reactstrap/lib/ModalHeader'
import ModalBody from 'reactstrap/lib/ModalBody'
import ModalFooter from 'reactstrap/lib/ModalFooter'
import Button from 'reactstrap/lib/Button'
import Nav from 'reactstrap/lib/Nav'
import NavItem from 'reactstrap/lib/NavItem'
import NavLink from 'reactstrap/lib/NavLink'
import TabContent from 'reactstrap/lib/TabContent'
import TabPane from 'reactstrap/lib/TabPane'
import Card from 'reactstrap/lib/Card'
import CardTitle from 'reactstrap/lib/CardTitle'
import FontAwesome from 'react-fontawesome'

import { useWidget } from '../../_common/hooks'
import { chartFormStrategy } from './edit/chartFormStrategy'
import { myNotifActions } from '../../../data/notifications/actions'
import { updateWidget } from '../../../data/widgets/actions'
import { SubmitHandler, useForm } from 'react-hook-form'
import { hasErorrs, MyInput } from '../utils'
import { IWidget } from '../../mySchemas'

interface Props {
    id: string
}

export const EditButton: React.FunctionComponent<Props> = (props: Props) => {
    const config = useWidget(props.id)
    const form = useForm<IWidget>({
        mode: 'onChange',
        reValidateMode: 'onChange'
    })
    const { register, handleSubmit, reset, getErrors, formState: { errors } } = form

    const [isOpen, setOpen] = React.useState(false)
    const [currentTab, setTab] = React.useState('general')

    const toggleModal = (event?: React.FormEvent<any>) => {
        if (event) event.preventDefault()
        if (!isOpen) {
            reset(config)
            setTab('general')
        }
        setOpen(!isOpen)
    }

    const marginInput = (side: 'top' | 'left' | 'right' | 'bottom'): React.JSX.Element => {
        const path = `margins.${side}` as const
        return <>
            <MyInput
                type='number'
                register={() => register(path, {
                    valueAsNumber: true,
                    required: 'Required',
                    min: { value: 0, message: 'Must be at least 0' },
                    max: { value: 100, message: 'Must be at most 100' }
                })}
                invalid={!!getErrors(path)} />
            <FormFeedback>{getErrors(path)?.message}</FormFeedback>
        </>
    }

    const getMarginForm = (): React.JSX.Element => {
        return <Card body style={{ padding: 10 }}>
            <CardTitle style={{ display: 'flex', justifyContent: 'center' }}>
                Margins
            </CardTitle>
            <Row>
                <Col xs={{ size: 4, offset: 4 }}>
                    {marginInput('top')}
                </Col>
            </Row>
            <Row>
                <Col xs={{ size: 4 }}>
                    {marginInput('left')}
                </Col>
                <Col xs={{ size: 4, offset: 4 }}>
                    {marginInput('right')}
                </Col>
            </Row>
            <Row>
                <Col xs={{ size: 4, offset: 4 }}>
                    {marginInput('bottom')}
                </Col>
            </Row>
        </Card>
    }

    const getModalTemplate = (): React.JSX.Element => {
        if (!config) return <div />
        return <Modal isOpen={isOpen}>
            <ModalHeader>Edit Widget</ModalHeader>
            <form onSubmit={handleSubmit(save)}>
                <ModalBody>
                    <Nav tabs fill={true}>
                        <NavItem style={{ cursor: 'pointer' }}>
                            <NavLink
                                active={currentTab === 'general'}
                                onClick={() => setTab('general')}>
                                General
                            </NavLink>
                        </NavItem>
                        <NavItem style={{ cursor: 'pointer' }}>
                            <NavLink
                                active={currentTab === 'specific'}
                                onClick={() => setTab('specific')}>
                                Chart
                            </NavLink>
                        </NavItem>
                    </Nav>
                    <TabContent activeTab={currentTab}
                        style={{
                            borderColor: 'transparent #dee2e6 #dee2e6 #dee2e6',
                            borderWidth: 1,
                            borderStyle: 'solid',
                            borderBottomLeftRadius: '.25rem',
                            borderBottomRightRadius: '.25rem'
                        }}>
                        <TabPane tabId='general' style={{ padding: 10 }}>
                            {getMarginForm()}
                        </TabPane>
                        <TabPane tabId='specific' style={{ padding: 10 }}>
                            {chartFormStrategy[config.type]?.(form)}
                        </TabPane>
                    </TabContent>
                </ModalBody>
                <ModalFooter>
                    <Button type='submit'
                        color='primary'
                        disabled={hasErorrs(errors)}>
                        Save
                    </Button>
                    <Button color='secondary'
                        onClick={cancel}>Cancel</Button>
                </ModalFooter>
            </form>
        </Modal>
    }

    const cancel = () => {
        setOpen(false)
    }

    const save: SubmitHandler<IWidget> = (data) => {
        return updateWidget({ ...config, ...data })
        .then(() => myNotifActions.success('Updated widget'))
        .then(() => setOpen(false))
        .catch(err => myNotifActions.error(err.message))
    }

    return <div>
        <Button className='pull-left'
            style={{ padding: '2 4 2 4' }}
            color='link'
            outline
            size='sm'
            onClick={toggleModal}>
            <FontAwesome name='cog' />
        </Button>
        {getModalTemplate()}
    </div>
}
