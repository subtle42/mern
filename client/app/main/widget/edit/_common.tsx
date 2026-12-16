import * as React from 'react'
import Card from 'reactstrap/lib/Card'
import Row from 'reactstrap/lib/Row'
import Col from 'reactstrap/lib/Col'
import Label from 'reactstrap/lib/Label'
import Collapse from 'reactstrap/lib/Collapse'
import FormGroup from 'reactstrap/lib/FormGroup'
import FormFeedback from 'reactstrap/lib/FormFeedback'
import { FieldPath, UseFormReturn } from 'react-hook-form'

import { MyInput } from '../../utils'
import { IWidget } from '../../../mySchemas'

export type WidgetForm = UseFormReturn<IWidget>
type Axis = 'xAxis' | 'yAxis'

// Empty number inputs map to undefined so optional fields are left unset instead of NaN
const optionalNumber = (value: unknown) =>
    value === '' || value === null || value === undefined ? undefined : Number(value)

export const buildNumberInput = (form: WidgetForm,
        path: FieldPath<IWidget>,
        label: string,
        range?: { min: number, max: number }
    ): React.JSX.Element => {
    const error = form.getErrors(path)
    return <div>
        <Label>{label}</Label>
        <MyInput
            type='number'
            register={() => form.register(path, {
                setValueAs: optionalNumber,
                ...(range && {
                    min: { value: range.min, message: `Must be at least ${range.min}` },
                    max: { value: range.max, message: `Must be at most ${range.max}` }
                })
            })}
            invalid={!!error} />
        <FormFeedback>{error?.message}</FormFeedback>
    </div>
}

export const buildLegendTemplate = (form: WidgetForm): React.JSX.Element => {
    return <Row>
        <Col>
            <FormGroup switch>
                <MyInput id='other.showLegend'
                    type='switch'
                    register={() => form.register('other.showLegend')} />
                <Label for='other.showLegend'>Show Legend</Label>
            </FormGroup>
        </Col>
    </Row>
}

export const buildAxisTemplate = (axis: Axis, form: WidgetForm): React.JSX.Element => {
    const show = form.watch(`${axis}.show`)
    return <Card body style={{ padding: 10 }}>
        <Row>
            <FormGroup switch style={{ display: 'flex', justifyContent: 'center' }}>
                <div>
                    <Label for={`${axis}.show`}>{axis}</Label>
                    <MyInput id={`${axis}.show`}
                        type='switch'
                        register={() => form.register(`${axis}.show`)} />
                </div>
            </FormGroup>
        </Row>
        <Collapse isOpen={!!show}>
            <Row>
                <Col>
                    {buildNumberInput(form, `${axis}.min`, 'Min')}
                </Col>
                <Col>
                    {buildNumberInput(form, `${axis}.max`, 'Max')}
                </Col>
                <Col>
                    {buildNumberInput(form, `${axis}.ticks`, 'Ticks', { min: 1, max: 20 })}
                </Col>
            </Row>
        </Collapse>
    </Card>
}
