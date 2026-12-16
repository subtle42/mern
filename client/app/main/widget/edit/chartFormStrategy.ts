import * as React from 'react'
import { histogramForm } from './histogram'
import { barGroupForm } from './barGrouped'
import { scatterForm } from './scatter'
import { WidgetForm } from './_common'

export const chartFormStrategy: { [key: string]: (form: WidgetForm) => React.JSX.Element } = {
    histogram: histogramForm,
    barGroup: barGroupForm,
    scatter: scatterForm,
    line: scatterForm
}
