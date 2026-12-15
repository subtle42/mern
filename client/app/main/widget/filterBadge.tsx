import * as React from 'react'
import FontAwesome from 'react-fontawesome'
import Tooltip from 'reactstrap/lib/Tooltip'
import Badge from 'reactstrap/lib/Badge'
import { useWidget, useSource } from '../../_common/hooks'
import { store } from '../../../data/store'
import { ISourceColumn } from '@mern/server/api/source/model'

type Props = {
    widgetId: string
}

const useFilter = (sourceId: string) => {
    const [filter, setFilter] = React.useState(
        store.getState().sources.filters[sourceId]
    )

    React.useEffect(() => {
        const unsubscribe = store.subscribe(() => {
            const newFilter = store.getState().sources.filters[sourceId]
            if (newFilter === filter) return
            setFilter(newFilter)
        })
        return () => unsubscribe()
    }, [sourceId])

    return filter
}

export const FilterBadge: React.FunctionComponent<Props> = (props: Props) => {
    const widget = useWidget(props.widgetId)
    const source = useSource(widget?.sourceId)
    const filters = useFilter(widget?.sourceId)
    const [isOpen, setOpen] = React.useState(false)
    if (!filters) return <div/>
    const keys = Object.keys(filters)
        .filter(key => !widget.dimensions.find(dim => dim === key))
    if (keys.length === 0) return <div/>

    return <div>
        <Tooltip isOpen={isOpen}
            transition={{ timeout: 150 }}
            toggle={() => setOpen(!isOpen)}
            placement='right'
            style={{ textAlign: 'left', fontSize: 10, maxWidth: 500 }}
            target={`filterTooltip_${props.widgetId}`}>
            {keys.map((key, index) => {
                const myCol = source.columns.find(col => col.ref === key) as ISourceColumn
                const data = filters[key].map(item => {
                    if (myCol.type === 'number') {
                        return Math.round(item)
                    } else if (myCol.type === 'datetime') {
                        return (new Date(item)).toDateString()
                    }
                    return item
                })
                .join(', ')
                return <div key={index}>{`${myCol.name}: ${data}`}</div>
            })}
        </Tooltip>
        <Badge id={`filterTooltip_${props.widgetId}`}
            color='info'
            style={{ position: 'absolute', margin: 4 }}>
            <FontAwesome name='filter' /> {keys.length}
        </Badge>
    </div>
}
