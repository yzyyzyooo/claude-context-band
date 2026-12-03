import { expect, test } from 'claude-code/testing'

const usage = (tokens: number) => ({
  startedAt: 0,
  context: { tokens, window: 200_000, percent: Math.round((tokens / 200_000) * 100) },
  rateLimits: [],
})

test('/ctx prints fill and bar', async ($, on) => {
  on('session.usage', () => ({ value: usage(150_000) }))
  on('command.register', () => ({ value: { command: 'ctx' } }))

  const ran = await $.command.run({ command: 'ctx' })
  expect(ran.text).toContain('75%')
  expect(ran.text).toContain('150k / 200k')
  expect(ran.text).toContain('███████████████░░░░░')
})

test('band shows fill and the new-session hint when high', async ($, on) => {
  on('session.usage', () => ({ value: usage(160_000) }))
  on('ui.toast', () => ({ value: undefined }))
  on('ui.render', () => ({ type: 'Box', children: [] }))
  on('command.register', () => ({ value: { command: 'ctx' } }))
  for (const surface of ['terminal', 'desktop'] as const) {
    await $.command.run({ command: 'ctx' }) // also unhides
    const ui = await $.ui.mount({
      plugin: 'context-band',
      surface,
      component: 'AbovePrompt',
      props: { hasSurvey: false, isWorking: false, maxRows: 10, columns: 100 },
    })
    expect(await ui.find({ type: 'Text', text: /80% context/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /새 세션/ })).toBeDefined()
    await ui.press({ key: 'hide' })
    expect(await ui.find({ type: 'Text', text: /context/ })).toBeUndefined()
    await ui.unmount()
  }
})
