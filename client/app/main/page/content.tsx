import 'react-grid-layout/css/styles.css'

import * as React from 'react'
import ReactGridLayout, { useContainerWidth } from 'react-grid-layout'
import { calcGridCellDimensions } from 'react-grid-layout/core'
import {Widget} from '../widget/widget'
import { usePage } from '../../_common/hooks'
import { store } from '../../../data/store'
import { updatePage } from '../../../data/pages/actions'
import { setWidgetSize } from '../../../data/widgets/actions'

interface Props {}

export const PageContent: React.FunctionComponent<Props> = (props: Props) => {
    const page = usePage(store.getState().pages.selected || '')
    const { width, containerRef } = useContainerWidth();
    const {cellWidth, cellHeight} = calcGridCellDimensions({
        cols: page ? page.gridConfig.cols : 4,
        rowHeight: 150,
        width: width,
        margin: page ? page.gridConfig.margin as any : [10,10],
        containerPadding: page ? page.gridConfig.containerPadding as any : [10, 10],
    })

    const buildGrid = (): React.JSX.Element => {
        if (!page) return <div />

        return <ReactGridLayout className='layout'
            gridConfig={page.gridConfig as any}
            layout={page.layout}
            width={width}
            resizeConfig={page.resizeConfig}
            dragConfig={{
                handle: '.card-title',
                ...page.dropConfig
            }}
            onDragStop={(layout) => updatePage(Object.assign({}, page, { layout }))}
            onResizeStop={(layout, oldItem, newItem, placeholder, ev, element) => {
                if (!newItem) throw Error('no newItem')
                if (!oldItem) throw Error('no old item')
                if (!element) throw Error('no element')
                setWidgetSize(oldItem.i, (cellWidth*newItem.w)-10, cellHeight*newItem.h-71)
                updatePage(Object.assign({}, page, { layout }))
            }}
            onResize={(layout, oldItem, newItem, placeholder, ev, element) => {
                if (!element || !element.parentElement) throw Error('no element')
                if (!oldItem) throw Error('no old item')
                if (!element) throw Error('no element')
                setWidgetSize(oldItem.i, element.parentElement.offsetWidth-10, element.parentElement.offsetHeight - 91)
            }}
        >
            {page.layout.map((layoutItem) => {
                return <div
                    style={{ zIndex: 100 - layoutItem.y - layoutItem.x }}
                    key={layoutItem.i} >
                    <Widget _id={layoutItem.i} />
                </div>
            })}
        </ReactGridLayout>
    }

    return <div ref={containerRef}>
        {buildGrid()}
    </div>
}
