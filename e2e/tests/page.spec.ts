import { buildMainPo } from "e2e/po/main.po";
import { createBook, createPage, generateRandomString } from "e2e/po/utils";
import test, { expect } from "playwright/test";


test.describe('Add Page', () => {
    let mainPage: ReturnType<typeof buildMainPo>
    const testPage = `testPage_${generateRandomString()}`

    test.beforeEach(async({page}) => {
        mainPage = buildMainPo(page)
        await page.goto('http://localhost:3333')
        await mainPage.nav.getMain().click()
    })

    test('clicking button should popup a modal', async({page}) => {
        await mainPage.page.getAddBtn().click()
        await expect(page.locator('.modal-body')).toHaveCount(1)
    })

    test.describe('modal', () => {
        test.beforeEach(async() => {
            await mainPage.page.getAddBtn().click()
        })

        test('create button should be disabled if input is invalid', async() => {
            await mainPage.page.addModal.getNameInput().fill('a')
            await expect(mainPage.page.addModal.getCreateBtn()).toBeDisabled()
        })

        test.describe('valid input', () => {
            test.beforeEach(async() => {
                await mainPage.page.addModal.getNameInput().fill(testPage)
            })

            test('create button should be enabled', async() => {
                await expect(mainPage.page.addModal.getCreateBtn()).toBeEnabled()
            })

            test('cancel button should do nothing', async({page}) => {
                await mainPage.page.addModal.getCancelBtn().click()
                await expect(page.getByText(testPage)).toHaveCount(0)
            })

            test('create button should make a new page in the current book', async({page}) => {
                await mainPage.page.addModal.getCreateBtn().click()
                await page.waitForResponse(res => res.request().method() === 'POST')
                await expect(page.getByText(testPage)).toHaveCount(1)
            })
        })
    })
})

test.describe('Edit page', () => {
    let mainPage: ReturnType<typeof buildMainPo>
    const testBook = `testBook_${generateRandomString()}`
    const testPage = `testPage_${generateRandomString()}`

    test.beforeAll(async() => {
        const bookId = await createBook(testBook)
        await createPage(testPage, bookId)
    })

    test.beforeEach(async({page}) => {
        mainPage = buildMainPo(page)
        await page.goto('http://localhost:3333')
        await mainPage.nav.getMain().click()
        await mainPage.book.dropdown.getOpenBtn().click()
        await mainPage.book.dropdown.selectBook(testBook).click()
    })

    test('clicking button should open the modal', async({page}) => {
        await mainPage.page.getEditBtn().click()
        await expect(page.locator('.modal-title')).toHaveText('Page Config')
    })

    test.describe('modal', () => {
        test.beforeEach(async() => {
            await mainPage.page.getEditBtn().click()
        })
    })
})