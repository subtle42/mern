import * as React from 'react'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, Mock, vi } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import * as utils from '../../../testUtils'
import { IPage } from '../../mySchemas'
import { setupServer } from 'msw/node'
import { http, HttpResponse } from 'msw'
import { PageContent } from './content'


// Captures the props the component passes to ReactGridLayout so callbacks can be driven directly
const gridProps: { current: any } = vi.hoisted(() => ({ current: null }))
const containerWidth = vi.hoisted(() => ({ width: 1000 }))

vi.mock('react-grid-layout', () => ({
    default: (props: any) => {
        gridProps.current = props
        return <div data-testid='grid'>{props.children}</div>
    },
    useContainerWidth: () => ({
        width: containerWidth.width,
        containerRef: { current: null },
    }),
}))

vi.mock('../widget/widget', () => ({
    Widget: ({ _id }: { _id: string }) => <div data-testid={`widget-${_id}`} />,
}))


const testId = 'page-content-test-id'
const layout = [
    { i: 'w1', x: 0, y: 0, w: 1, h: 1 },
    { i: 'w2', x: 1, y: 2, w: 2, h: 2 },
]
const testPage: IPage = {
    _id: testId,
    name: 'content page',
    bookId: 'bookId',
    gridConfig: {
        cols: 4,
        containerPadding: [10, 10],
        margin: [10, 10],
        rowHeight: 150,
    },
    dropConfig: { enabled: true },
    resizeConfig: { enabled: true },
    layout,
}

describe('PageContent component', () => {
    const mockServer = setupServer()
    
    beforeAll(() => {
        mockServer.listen({onUnhandledFrame: 'error'})
        containerWidth.width = 1000
        utils.pages.select(testId)
    })

    beforeEach(() => {
        // tests may upsert a modified page; restore the baseline for the next test
        utils.pages.upsert(testPage)
        render(<PageContent />)
    })

    afterEach(() => {
        vi.resetAllMocks()
        mockServer.resetHandlers()
    })

    afterAll(() => {
        vi.restoreAllMocks()
    })


    describe('rendering', () => {
        it('should render a widget for each layout item', () => {
            expect(screen.getByTestId('widget-w1')).toBeTruthy()
            expect(screen.getByTestId('widget-w2')).toBeTruthy()
        })

        it('should update the column count', () => {
            utils.pages.upsert({...testPage, gridConfig: {...testPage.gridConfig, cols: 10}})
            render(<PageContent />)
            expect(gridProps.current.gridConfig.cols).toEqual(10)
        })

        it('should update the resize enabled', () => {
            utils.pages.upsert({...testPage, resizeConfig: {enabled: false}})
            render(<PageContent />)
            expect(gridProps.current.resizeConfig.enabled).toEqual(false)
        })

        it('should set the width', () => {
            expect(gridProps.current.width).toEqual(1000)
        })

        it('should set the container padding', () => {
            const newVals = [83, 33]
            utils.pages.upsert({...testPage, gridConfig: {...testPage.gridConfig, containerPadding: newVals}})
            render(<PageContent />)
            expect(gridProps.current.gridConfig.containerPadding).toEqual(newVals)
        })

        it('should set the margin', () => {
            const newVals = [25, 45]
            utils.pages.upsert({...testPage, gridConfig: {...testPage.gridConfig, margin: newVals}})
            render(<PageContent />)
            expect(gridProps.current.gridConfig.margin).toEqual(newVals)
        })

        it('should enable resize and drag from the page config', () => {
            expect(gridProps.current.resizeConfig.enabled).toEqual(true)
            expect(gridProps.current.dragConfig.enabled).toEqual(true)
        })

        it('should map dropConfig.enabled to the drag enabled', () => {
            utils.pages.upsert({...testPage, dropConfig: {enabled: false}})
            render(<PageContent />)
            expect(gridProps.current.dragConfig.enabled).toEqual(false)
        })

        it('should use the card title as the drag handle', () => {
            expect(gridProps.current.dragConfig.handle).toEqual('.card-title')
        })

        it('should render widgets for an updated layout', () => {
            utils.pages.upsert({...testPage, layout: [{ i: 'w3', x: 0, y: 0, w: 1, h: 1 }]})
            const { container } = render(<PageContent />)
            expect(within(container).getByTestId('widget-w3')).toBeTruthy()
            expect(within(container).queryByTestId('widget-w1')).toBeNull()
            expect(within(container).queryByTestId('widget-w2')).toBeNull()
        })

        it('should render nothing in the grid for an empty layout', () => {
            utils.pages.upsert({...testPage, layout: []})
            const { container } = render(<PageContent />)
            expect(within(container).getByTestId('grid').children).toHaveLength(0)
        })

        it('should key each grid item by its layout id', () => {
            const keys = React.Children.map(gridProps.current.children, (child: any) => child.key)
            expect(keys).toEqual(['w1', 'w2'])
        })
    })

    describe('onDragStop', () => {
        const newLayout = [
            { i: 'w1', x: 2, y: 1, w: 1, h: 1 },
            { i: 'w2', x: 0, y: 0, w: 2, h: 2 },
        ]
        let putSpy: Mock

        beforeEach(() => {
            putSpy = vi.fn()
            mockServer.use(http.put('/api/pages', async({request}) => {
                const data = await request.json()
                putSpy(data)
                return HttpResponse.json(data)
            }))
        })

        it('should PUT the page with the new layout', async() => {
            gridProps.current.onDragStop(newLayout)
            await waitFor(() => expect(putSpy).toHaveBeenCalledTimes(1))
            expect(putSpy).toHaveBeenCalledWith({...testPage, layout: newLayout})
        })

        it('should keep the rest of the page config unchanged', async() => {
            gridProps.current.onDragStop(newLayout)
            await waitFor(() => expect(putSpy).toHaveBeenCalled())
            const sent = putSpy.mock.calls[0][0]
            expect(sent._id).toEqual(testId)
            expect(sent.gridConfig).toEqual(testPage.gridConfig)
            expect(sent.dropConfig).toEqual(testPage.dropConfig)
            expect(sent.resizeConfig).toEqual(testPage.resizeConfig)
        })

        it('should send the latest page from the store', async() => {
            const renamed = {...testPage, name: 'renamed page'}
            utils.pages.upsert(renamed)
            render(<PageContent />)
            gridProps.current.onDragStop(newLayout)
            await waitFor(() => expect(putSpy).toHaveBeenCalled())
            expect(putSpy).toHaveBeenCalledWith({...renamed, layout: newLayout})
        })

        it('should send an empty layout', async() => {
            gridProps.current.onDragStop([])
            await waitFor(() => expect(putSpy).toHaveBeenCalled())
            expect(putSpy).toHaveBeenCalledWith({...testPage, layout: []})
        })

        it('should reject when the server errors', async() => {
            mockServer.use(http.put('/api/pages', () => new HttpResponse(null, {status: 500})))
            await expect(gridProps.current.onDragStop(newLayout)).rejects.toThrow()
        })
    })

})
