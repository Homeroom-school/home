// The main family flow in a real browser, against local Supabase.
import { expect, test as base, type Page } from '@playwright/test'
import { admin, createFamily, deleteFamilies, deleteStaleFamilies, type Family } from '../../src/lib/supabaseTestFamilies'

const marker = 'browser-test'
const PIN = '2468'

const test = base.extend<{ family: Family }>({
  // oxlint-disable-next-line no-empty-pattern -- Playwright requires this shape
  family: async ({}, provide) => {
    const family = await createFamily(marker, 'family')
    await provide(family)
    await deleteFamilies(family)
  },
})

test.beforeAll(() => deleteStaleFamilies(marker))

async function signIn(page: Page, family: Family) {
  await page.goto('/')
  // Demo mode never shows this screen, so this also proves we're on Supabase.
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible()
  await page.getByLabel('Email').fill(family.email)
  await page.getByLabel('Password').fill(family.password)
  await page.getByRole('button', { name: 'Sign in' }).click()
}

test('an assignment goes from the parent to the student and back', async ({ page, family }) => {
  await signIn(page, family)

  await page.getByLabel('New PIN', { exact: true }).fill(PIN)
  await page.getByLabel('Confirm new PIN').fill(PIN)

  await page.getByRole('button', { name: 'Add student' }).first().click()
  const studentForm = page.getByRole('dialog', { name: 'Add a student' })
  await studentForm.getByLabel('First name').fill('Maya')
  await studentForm.getByRole('button', { name: 'Add student' }).click()
  await expect(page.getByRole('button', { name: 'Edit Maya' })).toBeVisible()

  await page.getByRole('link', { name: 'Assignments' }).click()
  await page.getByRole('button', { name: 'New assignment' }).click()
  const assignmentForm = page.getByRole('dialog', { name: 'New assignment' })
  await assignmentForm.getByLabel('Title').fill('Fraction strips')
  await assignmentForm.getByRole('button', { name: 'Add assignment' }).click()
  await expect(page.getByRole('button', { name: 'Edit Fraction strips' })).toBeVisible()

  await page.getByRole('link', { name: 'Lock and go to student view' }).click()
  await expect(page.getByRole('heading', { name: 'Fraction strips' })).toBeVisible()
  await page.getByRole('button', { name: 'I finished this' }).click()
  await page.getByPlaceholder('Anything to tell your parent?').fill('I made six')
  await page.getByRole('button', { name: 'Send to parent' }).click()
  await expect(page.getByText('Sent. A parent will check it soon.')).toBeVisible()

  await page.getByRole('link', { name: 'Parent portal' }).click()
  await page.getByLabel('Parent PIN').fill(PIN)
  await expect(page.getByText('I made six')).toBeVisible()
  await page.getByRole('button', { name: 'Verify' }).click()
  await expect(page.getByText("You're all caught up")).toBeVisible()

  const { data } = await admin.from('assignments').select('title, status, student_note').eq('parent_id', family.id).throwOnError()
  expect(data).toEqual([{ title: 'Fraction strips', status: 'verified', student_note: 'I made six' }])
})

test('the parent pages stay closed without the right PIN', async ({ page, family }) => {
  await family.client.rpc('set_parent_pin', { new_pin: PIN }).throwOnError()
  await signIn(page, family)
  const pin = page.getByLabel('Parent PIN')
  const parentPage = page.getByRole('heading', { name: 'Assignments' })

  await expect(pin).toBeAttached()
  await page.goto('/parent/assignments')
  await expect(pin).toBeAttached()
  await expect(parentPage).toBeHidden()

  await pin.fill('1357')
  await expect(page.getByRole('alert')).toHaveText("That PIN isn't right.")
  await expect(parentPage).toBeHidden()

  await pin.fill(PIN)
  await expect(parentPage).toBeVisible()

  await page.reload()
  await expect(pin).toBeAttached()
  await expect(parentPage).toBeHidden()
})
