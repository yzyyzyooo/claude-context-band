export type ContextFill = { percent: number; tokens: number; window: number }

declare module 'claude-code' {
  interface PluginState {
    'context-band': { fill: ContextFill | null; isHidden: boolean }
  }
}
