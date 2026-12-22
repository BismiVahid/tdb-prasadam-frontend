import '@testing-library/jest-dom/vitest'
import { afterEach, beforeEach, vi } from 'vitest'
import { configureMockApi, resetMockApi, resetMockApiConfig } from '../api'

beforeEach(() => {
  // Fast, reliable API for tests. Tests that need failures turn them on.
  configureMockApi({ failureRate: 0, minDelayMs: 0, maxDelayMs: 5 })
  resetMockApi()
  localStorage.clear()
  sessionStorage.clear()
})

afterEach(() => {
  // Remove any matchMedia a test installed (jsdom has none by default).
  Reflect.deleteProperty(window, 'matchMedia')
  resetMockApiConfig()
  vi.restoreAllMocks()
})
