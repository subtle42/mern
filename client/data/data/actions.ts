import { IWidget } from '../../app/mySchemas'
import { store } from '../store'
import axios from 'axios'
// import { IWidget, IQuery } from 'common/models'


export interface IQuery {
    sourceId: string
    measures: {ref: string}[]
    dimensions: string[]
    filters: {
        [key: string]: any[]
    }
}

class DataActions {
    private nameSpace = 'data'
    private myStore: any = store
    private lastQuery = {}

    sendDispatch (type, payload) {
        this.myStore.dispatch(new Promise((resolve) => {
            resolve({
                type: `${this.nameSpace}/${type}`,
                payload,
            })
        }))
    }

    query (widget:IWidget, filter): Promise<void> {
        const query: IQuery = {
            sourceId: widget.sourceId,
            measures: widget.measures,
            dimensions: widget.dimensions,
            filters: filter
        }

        return axios.post(`/api/sources/query`, query)
        .then(res => this.sendDispatch('setData', {
            _id: widget._id,
            data: res.data
        }))
    }
}

export const myDataActions = new DataActions()
