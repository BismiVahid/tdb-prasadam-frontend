export type ApiErrorCode =
  | 'NETWORK' // simulated random failure, safe to retry
  | 'NOT_FOUND'
  | 'VALIDATION'

export class ApiError extends Error {
  code: ApiErrorCode

  constructor(code: ApiErrorCode, message: string) {
    super(message)
    this.name = 'ApiError'
    this.code = code
  }
}

export interface MockApiConfig {
  /** Probability (0..1) that a call fails with a NETWORK error. */
  failureRate: number
  minDelayMs: number
  maxDelayMs: number
}

const DEFAULT_CONFIG: MockApiConfig = {
  failureRate: 0.1,
  minDelayMs: 200,
  maxDelayMs: 1000,
}

let config: MockApiConfig = { ...DEFAULT_CONFIG }

export function configureMockApi(overrides: Partial<MockApiConfig>): void {
  config = { ...config, ...overrides }
}

export function resetMockApiConfig(): void {
  config = { ...DEFAULT_CONFIG }
}

/**
 * Runs `work` the way a real network call would: after a random delay, and
 * sometimes failing. A simulated failure happens BEFORE `work` runs, so a
 * failed call never changes any data and is always safe to retry.
 */
export function simulate<T>(work: () => T): Promise<T> {
  const { minDelayMs, maxDelayMs, failureRate } = config
  const delay = minDelayMs + Math.random() * (maxDelayMs - minDelayMs)

  return new Promise<T>((resolve, reject) => {
    setTimeout(() => {
      if (Math.random() < failureRate) {
        reject(new ApiError('NETWORK', 'Network error. Please try again.'))
        return
      }
      try {
        resolve(work())
      } catch (error) {
        reject(error)
      }
    }, delay)
  })
}
