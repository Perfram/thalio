/**
 * Workaround for a known payload-auth 3.0.0 issue. Delete once a fix ships.
 *
 * The Better Auth admin plugin adds `sessions.impersonatedBy`, so two fields on
 * `sessions` point at `users`. The adapter resolves the join correctly and then
 * logs the ambiguity on every session lookup.
 */
const SILENCED_ADAPTER_MESSAGES = [/^forward join field selection ambiguous for 'user' on \w+:/]

const FLAG = Symbol.for('payload-website.payload-auth-warnings-silenced')

export function silenceKnownPayloadAuthWarnings() {
  const scope = globalThis as unknown as Record<symbol, boolean>
  if (scope[FLAG]) return
  scope[FLAG] = true

  const original = console.error
  console.error = (...args: unknown[]) => {
    const [tag, message] = args
    if (
      tag === '[payload-db-adapter]' &&
      typeof message === 'string' &&
      SILENCED_ADAPTER_MESSAGES.some((pattern) => pattern.test(message))
    ) {
      return
    }
    original.apply(console, args)
  }
}
