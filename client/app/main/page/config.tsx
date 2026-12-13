import * as React from 'react'
import Modal from 'reactstrap/lib/Modal'
import ModalHeader from 'reactstrap/lib/ModalHeader'
import ModalBody from 'reactstrap/lib/ModalBody'
import Row from 'reactstrap/lib/Row'
import Col from 'reactstrap/lib/Col'
import Label from 'reactstrap/lib/Label'
import Tooltip from 'reactstrap/lib/Tooltip'
import Button from 'reactstrap/lib/Button'
import ModalFooter from 'reactstrap/lib/ModalFooter'
import FormFeedback from 'reactstrap/lib/FormFeedback'
import FormGroup from 'reactstrap/lib/FormGroup'
import Card from 'reactstrap/lib/Card'
import CardTitle from 'reactstrap/lib/CardTitle'
import FontAwesome from 'react-fontawesome'


import { usePages, useSelected } from '../../_common/hooks'
import './page.css'
import { store } from '../../../data/store'
// import { IPage } from '@mern/server/api/page/model'
import { myNotifActions } from '../../../data/notifications/actions'
import { useForm } from 'react-hook-form'
import { handleRegister, hasErorrs, MyInput } from '../utils'
import { updatePage } from '../../../data/pages/actions'
import { IPage, PageResolver} from '../../mySchemas'

interface Props {}


export const PageConfigButton: React.FunctionComponent<Props> = (props: Props) => {
    const {register, handleSubmit, getValues, reset, formState: {errors, isDirty}} = useForm<IPage>({
        mode: 'onChange',
        reValidateMode: 'onChange',
        resolver: PageResolver,
        defaultValues: {
            name: '',
        },
    })
    const [isOpen, setOpen] = React.useState(false)
    const [tips, setTips] = React.useState({
        draggable: false,
        resizable: false,
        rearrangeable: false
    })
    const pages = usePages()
    const selectedPage = useSelected('pages')

    const open = () => {
        if (!selectedPage) {
            console.warn(`Unable to find a selected page.`)
            return
        }
        const toEdit = store.getState().pages.list.find(page => page._id === selectedPage) as IPage
        if (!toEdit) {
            console.warn(`Unable to find page: ${selectedPage}`)
            return
        }
        reset(toEdit)
        setOpen(true)
    }

    const close = () => {
        if (hasErorrs(errors)) return
        const data = getValues()
        const page = store.getState().pages.list.find(page => page._id === selectedPage) as IPage
        updatePage({...page, ...data})
        .then(() => myNotifActions.notify('success', 'Page updated'))
        .then(() => setOpen(false))
        .catch(err => myNotifActions.notify('danger', err.message))
    }

    const toggleTooltip = (loc: string): void => {
        tips[loc] = !tips[loc]
        setTips({ ...tips })
    }

    const getFormTemplate = (): React.JSX.Element => {
        if (!isOpen) return <div></div>
        return <div>
            <Row>
                <Col xs={6}>
                    <FormGroup>
                        <Label>Name</Label>
                        <MyInput
                            register={() => register('name')}
                            placeholder='Enter Name'
                            invalid={!!errors.name}
                        />
                        <FormFeedback>{errors.name?.message}</FormFeedback>
                    </FormGroup>
                </Col>
                <Col xs={6}>
                    <FormGroup>
                        <Label>Column Count</Label>
                        <MyInput
                            type='number'
                            min={1}
                            max={30}
                            register={() => register('gridConfig.cols', handleRegister({valueAsNumber: true}))}
                            invalid={!!errors.gridConfig?.cols} 
                        />
                        <FormFeedback>{errors.gridConfig?.cols?.message}</FormFeedback>
                    </FormGroup>
                </Col>
            </Row>
            <Row>
                <Col xs={6}>
                    <Card body style={{ padding: 10 }}>
                        <CardTitle style={{ display: 'flex', justifyContent: 'center' }}>
                            Widget Padding
                        </CardTitle>
                        <Row>
                            <Col xs={6}>
                                <Label>Sides</Label>
                                <MyInput
                                    type='number'
                                    min={0}
                                    max={100}
                                    register={() => register('gridConfig.margin.0', handleRegister({
                                        required: true,
                                        min: 0,
                                        valueAsNumber: true,
                                        max: 100
                                    }))}
                                    invalid={errors.gridConfig?.margin ? !!errors.gridConfig?.margin[0]?.message : false}
                                />
                                <FormFeedback>{errors.gridConfig?.margin && errors.gridConfig?.margin[0]?.message}</FormFeedback>
                            </Col>
                            <Col xs={6}>
                                <Label>Vertical</Label>
                                <MyInput
                                    type='number'
                                    min={0}
                                    max={100}
                                    register={() => register('gridConfig.margin.1', handleRegister({
                                        required: true,
                                        min: 0,
                                        valueAsNumber: true,
                                        max: 100
                                    }))}
                                    invalid={errors.gridConfig?.margin ? !!errors.gridConfig?.margin[1]?.message : false}
                                />
                                <FormFeedback>{errors.gridConfig?.margin && errors.gridConfig?.margin[0]?.message}</FormFeedback>
                            </Col>
                        </Row>
                    </Card>
                </Col>
                <Col xs ={6}>
                    <Card body style={{ padding: 10 }}>
                        <CardTitle style={{ display: 'flex', justifyContent: 'center' }}>
                            Page Margins
                        </CardTitle>
                        <Row>
                            <Col xs={6}>
                                <Label>Sides</Label>
                                <MyInput
                                    type='number'
                                    min={0}
                                    max={100}
                                    register={() => register('gridConfig.containerPadding.0', handleRegister({
                                        required: true,
                                        min: 0,
                                        valueAsNumber: true,
                                        max: 100
                                    }))}
                                    invalid={errors.gridConfig?.containerPadding ? !!errors.gridConfig?.containerPadding[0]?.message : false} 
                                />
                                <FormFeedback>{errors.gridConfig?.containerPadding && errors.gridConfig?.containerPadding[0]?.message}</FormFeedback>
                            </Col>
                            <Col xs={6}>
                                <Label>Vertical</Label>
                                <MyInput
                                    type='number'
                                    min={0}
                                    max={100}
                                    register={() => register('gridConfig.containerPadding.1', handleRegister({
                                        required: true,
                                        min: 0,
                                valueAsNumber: true,
                                        max: 100
                                    }))}
                                    invalid={errors.gridConfig?.containerPadding ? !!errors.gridConfig?.containerPadding[1]?.message : false} 
                                />
                                <FormFeedback>{errors.gridConfig?.containerPadding && errors.gridConfig?.containerPadding[1]?.message}</FormFeedback>
                            </Col>
                        </Row>
                    </Card>
                </Col>
            </Row>
            <Row style={{ marginTop: 20 }}>
                <Col xs={4}>
                   <FormGroup switch>
                        <MyInput id='isDraggable'
                            type='switch'
                            register={() => register('dropConfig.enabled')}
                        />
                        <Label>Draggable</Label>
                        <FontAwesome
                            name='question-circle'
                            id='draggable-tip'
                            style={{ marginLeft: 10 }}/>
                        <Tooltip isOpen={tips.draggable}
                            toggle={() => toggleTooltip('draggable')}
                            target='draggable-tip'>
                            If turned off it will disable dragging on all widgets.
                        </Tooltip>
                    </FormGroup>
                </Col>
                <Col xs={4}>
                    <FormGroup switch>
                        <MyInput
                            type='switch'
                            register={() => register('resizeConfig.enabled')}
                        />
                        <Label>Resizable</Label>
                        <FontAwesome
                            name='question-circle'
                            id='resizable-tip'
                            style={{ marginLeft: 10 }}/>
                        <Tooltip isOpen={tips.resizable}
                            toggle={() => toggleTooltip('resizable')}
                            target='resizable-tip'>
                            If turned off it will resizing dragging on all widgets.
                        </Tooltip>
                    </FormGroup>
                </Col>
                <Col xs={4} style={{ paddingLeft: 0 }}>
                    {/* <FormGroup switch>
                        <MyInput
                            type='switch'
                            register={() => register('preventCollision')}
                        />
                        <Label>No Collision</Label>
                            <FontAwesome
                                name='question-circle'
                                id='rearrangeable-tip'
                                style={{ marginLeft: 10 }}/>
                            <Tooltip isOpen={tips.rearrangeable}
                                toggle={() => toggleTooltip('rearrangeable')}
                                target='rearrangeable-tip'>
                                Grid items won't change position when being dragged over.
                            </Tooltip>
                    </FormGroup> */}
                </Col>
            </Row>
        </div>
    }

    const getModal = (): React.JSX.Element => {
        return <Modal size='md'
            isOpen={isOpen}
            onClosed={() => setOpen(false)}>
            <ModalHeader>Page Config</ModalHeader>
            <ModalBody>
                {getFormTemplate()}
            </ModalBody>
            <ModalFooter>
                <Button color='primary'
                    disabled={hasErorrs(errors)}
                    onClick={() => close()}>
                    Save
                </Button>
                <Button color='secondary'
                    onClick={() => setOpen(false)}>
                    Cancel
                </Button>
            </ModalFooter>
        </Modal>
    }

    return <div hidden={pages.length === 0}>
        <div data-testid="pageConfigBtn" className='fixed-plugin' onClick={() => open()}>
            <FontAwesome style={{ paddingTop: 6 }} size='2x' name='cog' />
        </div>
        {getModal()}
    </div>
}
