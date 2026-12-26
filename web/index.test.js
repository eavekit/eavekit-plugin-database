import assert from 'node:assert/strict'
import { register } from 'node:module'
import { test } from 'node:test'

// 检查时不装 eavekit-web，给最小的替身。认不认得由框架那边拿真的再查一遍
const stub = 'data:text/javascript,' + encodeURIComponent('export const definePlugin = x => x')
register('data:text/javascript,' + encodeURIComponent(`export const resolve = (name, at, next) => name === 'eavekit-web' ? { url: ${JSON.stringify(stub)}, shortCircuit: true } : next(name, at)`))
const { createDatabase, databasePlugin } = await import('./index.js')

test('报名字、版本和菜单', () => {
  assert.deepEqual(databasePlugin(), { name: 'database', protocol: '0.1', blocks: [] })
})
test('只有看，没有别的', async () => {
  const asked = [], it = createDatabase({ api: { get: async path => { asked.push(path); return 1 } } })
  assert.deepEqual([await it.load(), Object.keys(it), asked], [1, ['load'], ['/admin/database']])
})
