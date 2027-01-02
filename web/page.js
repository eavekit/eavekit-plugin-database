// 现成的数据库页，在后台安装时由插件管理加载。站点也可以不用它，照 index.js 自己写
import { h } from 'vue'
import { createDatabase, databasePlugin } from './index.js'
import { inZone, page, size } from './parts.js'
import { words } from './text.js'

const fact = (name, value, bad) => h('div', [h('dt', name), h('dd', { class: bad && 'bad' }, value)])

export const createPage = host => {
  inZone(host)
  const database = createDatabase(host), t = words(host)
  const big = n => n == null ? t('size.unknown') : size(n)
  const short = n => new Intl.NumberFormat(host.lang || 'zh-CN', { notation: 'compact', maximumFractionDigits: 1 }).format(n).replace(/(?=[万亿])/, ' ') // i18n: 中文的数位
  const many = n => n == null ? '' : n >= 1e4 ? t('rows.about', { n: short(n) }) : t('rows', { n })
  return page('database', () => t('page.title'), {
    state: { got: null, open: '' }, fresh: true, load: async ({ s }) => { s.got = await database.load() },
    view: k => {
      const { kind, version, size: all, used, most, tight, pending, cache, plugins, others } = k.s.got
      const top = Math.max(1, ...plugins.map(p => p.size || 0))
      const line = p => {
        const open = k.s.open === p.name
        return h('li', { key: p.name }, [
          h('div', { class: 'what' }, [h('b', p.title), h('small', p.rows == null ? t('tables', { n: p.tables.length }) : t('both', { tables: t('tables', { n: p.tables.length }), rows: many(p.rows) }))]),
          h('span', { class: 'num' }, big(p.size)),
          k.button(open ? t('close') : t('open'), () => { k.s.open = open ? '' : p.name }, { 'aria-expanded': open, 'aria-label': open ? t('close.of', { title: p.title }) : t('open.of', { title: p.title }) }),
          h('div', { class: 'bar', 'aria-hidden': 'true' }, h('i', { style: { width: `${(p.size || 0) / top * 100}%` } })),
          open && h('table', h('tbody', p.tables.map(x => h('tr', { key: x.name }, [h('td', x.name), h('td', many(x.rows)), h('td', big(x.size))]))))
        ])
      }
      return [
        h('dl', [fact(t('kind'), `${kind} ${version}`), fact(t('total'), big(all)), most && fact(t('used'), `${used} / ${most}`, tight), fact(t('cache'), cache || t('memory'))]),
        tight && h('p', { class: 'bad' }, t('tight')),
        pending.length ? h('p', { class: 'bad' }, t('pending', { n: pending.length, all: pending })) : h('p', { class: 'good' }, t('pending.none')),
        h('h3', t('plugins')),
        plugins.length ? h('ul', plugins.map(line)) : k.none(t('none')),
        others.length > 0 && [
          h('h3', t('others')),
          h('p', t('others.why')),
          h('ul', others.map(x => h('li', { key: x.name }, [h('div', { class: 'what' }, [h('b', x.name), h('small', many(x.rows))]), h('span', { class: 'num' }, big(x.size))])))
        ]
      ]
    }
  })
}

export default host => databasePlugin({
  // title 给旧版框架看，新版用 label，跟着语言变
  blocks: [{ id: 'all', path: '/database', title: '数据库', label: () => words(host)('page.title'), // i18n: 旧版框架只认 title
    component: createPage(host), fits: ['page', 'settings'], perm: 'database:read' }]
})
