export type RequestOptions = {
  signal?: AbortSignal
  retries?: number
}

export async function readJsonSafe<T>(res: Response): Promise<T | null> {
  try {
    return (await res.json()) as T
  } catch {
    return null
  }
}

export function extractApiError(status: number, fallback: string, body?: { error?: string } | null): Error {
  const message = body?.error?.trim() || `${fallback}: ${status}`
  return new Error(message)
}

export async function fetchJsonWithRetry<T>(
  input: RequestInfo | URL,
  init: RequestInit = {},
  options: RequestOptions = {},
): Promise<{ res: Response; json: T | null }> {
  const retries = Math.max(0, options.retries ?? 0)
  let attempt = 0
  while (true) {
    try {
      const res = await fetch(input, { ...init, signal: options.signal })
      const json = await readJsonSafe<T>(res)
      return { res, json }
    } catch (error) {
      if (options.signal?.aborted || attempt >= retries) throw error
      attempt += 1
    }
  }
}
