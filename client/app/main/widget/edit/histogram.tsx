import * as React from 'react'
import Row from 'reactstrap/lib/Row'
import Col from 'reactstrap/lib/Col'
import FormGroup from 'reactstrap/lib/FormGroup'

import { buildAxisTemplate, buildNumberInput, WidgetForm } from './_common'

export const histogramForm = (form: WidgetForm): React.JSX.Element => {
    return <>
        <Row>
            <Col>
                <FormGroup>
                    {buildNumberInput(form, 'other.ticks', 'Ticks', { min: 1, max: 50 })}
                </FormGroup>
            </Col>
        </Row>
        <Row>
            <Col>
                <FormGroup>
                    {buildAxisTemplate('xAxis', form)}
                </FormGroup>
            </Col>
        </Row>
        <Row>
            <Col>
                <FormGroup>
                    {buildAxisTemplate('yAxis', form)}
                </FormGroup>
            </Col>
        </Row>
    </>
}
