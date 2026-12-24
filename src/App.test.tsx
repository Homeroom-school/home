import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

let root: Root
let container: HTMLElement

/** Opens the whole app at a path. Demo mode counts as signed in, so signed-out tests swap in an empty Supabase session. */
async function openApp(path: string, { signedOut = false } = {}) {
  vi.resetModules()
  if (signedOut) {
    vi.doMock('./lib/supabase', () => ({
      isSupabaseConfigured: true,
      supabase: {
        auth: {
          getSession: async () => ({ data: { session: null } }),
          onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
        },
      },
    }))
  } else {
    vi.doMock('./lib/supabase', () => ({ isSupabaseConfigured: false, supabase: null }))
  }
  window.history.replaceState(null, '', path)
  const { default: App } = await import('./App')
  await act(async () => root.render(<App />))
}

const heading = () => container.querySelector('h1')?.textContent
const button = (name: string) => [...container.querySelectorAll('button')].find((b) => (b.getAttribute('aria-label') ?? b.textContent)?.trim() === name)
const click = (name: string) => act(async () => button(name)!.click())

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  localStorage.clear()
  // jsdom has no showModal() or close(). Focus trapping and Escape are the browser's job and aren't covered here.
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true
  }
  HTMLDialogElement.prototype.close = function () {
    this.open = false
    this.dispatchEvent(new Event('close'))
  }
  container = document.body.appendChild(document.createElement('div'))
  root = createRoot(container)
})

afterEach(async () => {
  await act(async () => root.unmount())
  container.remove()
  vi.doUnmock('./lib/supabase')
  vi.unstubAllGlobals()
})

describe('welcome page', () => {
  it.each([{ signedOut: true }, { signedOut: false }])('opens at /welcome when signedOut is $signedOut', async (options) => {
    await openApp('/welcome', options)
    await vi.waitFor(() => expect(heading()).toBe('Learning starts at home.'))
    expect(window.location.pathname).toBe('/welcome')
    expect(button('Welcome Home')?.disabled).toBe(true)
  })

  it.each([
    { opener: 'How it works', title: 'How Home works' },
    { opener: 'FAQ', title: 'Family questions' },
  ])('opens and closes "$opener"', async ({ opener, title }) => {
    await openApp('/welcome')
    await vi.waitFor(() => expect(button(opener)).toBeDefined())
    const dialog = container.querySelector('dialog')!
    expect(dialog.open).toBe(false)

    await click(opener)
    expect(dialog.open).toBe(true)
    expect(dialog.querySelector('h2')?.textContent).toBe(title)
    expect(document.activeElement).toBe(dialog.querySelector('h2'))

    await click('Close')
    expect(dialog.open).toBe(false)
  })
})

describe('existing routes', () => {
  it.each(['/', '/parent'])('still sends signed-out visitors from %s to sign in', async (path) => {
    await openApp(path, { signedOut: true })
    await vi.waitFor(() => expect(heading()).toBe('Welcome back'))
    expect(window.location.pathname).toBe('/login')
  })

  it('still opens the student page at / for a signed-in family', async () => {
    await openApp('/')
    await vi.waitFor(() => expect(heading()).toMatch(/^Good \w+, \w+$/))
    expect(window.location.pathname).toBe('/')
  })
})
