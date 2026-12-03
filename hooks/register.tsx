import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { ContextFill } from '../types'

const WARN = 70
const BAR = 20

const fill = atom({ plugin: 'context-band', key: 'fill' } as const, null)
const isHidden = atom({ plugin: 'context-band', key: 'isHidden' } as const, false)

const bar = (percent: number): string => {
  const on = Math.round((Math.min(100, Math.max(0, percent)) / 100) * BAR)
  return '█'.repeat(on) + '░'.repeat(BAR - on)
}

const k = (n: number): string => `${Math.round(n / 1000)}k`

async function refresh($: EngineInterface): Promise<void> {
  const { context } = await $.session.usage()
  if (context.tokens === undefined) return
  const next: ContextFill = {
    percent: context.percent ?? Math.round((context.tokens / context.window) * 100),
    tokens: context.tokens,
    window: context.window,
  }
  const prev = await read($, fill)
  await update($, fill, () => next)
  if (next.percent >= WARN && (prev === null || prev.percent < WARN)) {
    $.ui.toast(`컨텍스트 ${next.percent}%: 새 세션으로 넘어가기 권장`)
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'ctx',
      description: 'Show context window fill (tokens / window / %)',
    })
    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    await refresh($)
    return next(e)
  })

  on('command.run', { command: 'ctx' }, async $ => {
    await refresh($)
    await update($, isHidden, () => false)
    const f = await read($, fill)
    return {
      text: f
        ? `Context: ${k(f.tokens)} / ${k(f.window)} (${f.percent}%) ${bar(f.percent)}`
        : 'Context: no reading yet (no model turn so far).',
    }
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const f = await read($, fill)
    if (e.props.hasSurvey || f === null || (await read($, isHidden))) return next(e)

    const { Box, Button, Text } = $.ui.resolve(e)
    const isHigh = f.percent >= WARN
    const color = isHigh ? 'warning' : f.percent >= 50 ? 'remember' : 'success'

    return (
      <Box>
        <Text color={color}>{bar(f.percent)} </Text>
        <Text bold={isHigh}>
          {f.percent}% context ({k(f.tokens)}/{k(f.window)})
        </Text>
        {isHigh ? <Text color="warning"> → 새 세션 권장</Text> : null}
        <Text> </Text>
        <Button key="hide" label="Hide" onPress={() => update($, isHidden, () => true)} />
      </Box>
    )
  })
}
