// 现成的数据库页，在后台安装时由插件管理加载。站点也可以不用它，照 index.js 自己写
import { h } from 'vue'
import { createDatabase, databasePlugin } from './index.js'
import { inZone, page, size } from './parts.js'

const big = n => n == null ? '看不出多大' : size(n)
const many = n => n == null ? '' : n >= 1e4 ? `约 ${(n / 1e4).toFixed(1)} 万行` : `${n} 行`
const fact = (name, value, bad) => h('div', [h('dt', name), h('dd', { class: bad && 'bad' }, value)])

export const createPage = host => {
  inZone(host)
  const database = createDatabase(host)
  return page('database', '数据库', {
    state: { got: null, open: '' }, fresh: true, load: async ({ s }) => { s.got = await database.load() },
    view: k => {
      const { kind, version, size: all, used, most, tight, pending, cache, plugins, others } = k.s.got
      const top = Math.max(1, ...plugins.map(p => p.size || 0))
      const line = p => {
        const open = k.s.open === p.name
        return h('li', { key: p.name }, [
          h('div', { class: 'what' }, [h('b', p.title), h('small', [`${p.tables.length} 张表`, many(p.rows)].filter(Boolean).join('，'))]),
          h('span', { class: 'num' }, big(p.size)),
          k.button(open ? '收起' : '看表', () => { k.s.open = open ? '' : p.name }, { 'aria-expanded': open, 'aria-label': `${open ? '收起' : '看'}${p.title}的表` }),
          h('div', { class: 'bar', 'aria-hidden': 'true' }, h('i', { style: { width: `${(p.size || 0) / top * 100}%` } })),
          open && h('table', h('tbody', p.tables.map(t => h('tr', { key: t.name }, [h('td', t.name), h('td', many(t.rows)), h('td', big(t.size))]))))
        ])
      }
      return [
        h('dl', [fact('种类', `${kind} ${version}`), fact('一共占', big(all)), most && fact('连接', `${used} / ${most}`, tight), fact('缓存', cache || '在内存里')]),
        tight && h('p', { class: 'bad' }, '连接快用完了，再多就会有人打不开。看看是不是有别的程序也连着这个库'),
        pending.length ? h('p', { class: 'bad' }, `还有 ${pending.length} 处没升级：${pending.join('、')}。在服务器上做`) : h('p', { class: 'good' }, '升级都做完了'),
        h('h3', '每个插件占多少'),
        h('ul', plugins.map(line)),
        others.length > 0 && [
          h('h3', '认不出是谁的表'),
          h('p', '多半是站点自己的，或者卸掉的插件留下的。这里只能看，不能删'),
          h('ul', others.map(t => h('li', { key: t.name }, [h('div', { class: 'what' }, [h('b', t.name), h('small', many(t.rows))]), h('span', { class: 'num' }, big(t.size))])))
        ]
      ]
    }
  })
}

export default host => databasePlugin({
  blocks: [{ id: 'all', path: '/database', title: '数据库', component: createPage(host), fits: ['page', 'settings'], perm: 'database:read' }]
})
