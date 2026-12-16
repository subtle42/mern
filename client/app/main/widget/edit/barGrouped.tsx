import * as React from 'react'
import Row from 'reactstrap/lib/Row'
import Col from 'reactstrap/lib/Col'
import FormGroup from 'reactstrap/lib/FormGroup'

import { buildAxisTemplate, buildLegendTemplate, WidgetForm } from './_common'

export const barGroupForm = (form: WidgetForm): React.JSX.Element => {
    return <>
        <Row>
            <Col>
                <FormGroup>
                    {buildLegendTemplate(form)}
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
