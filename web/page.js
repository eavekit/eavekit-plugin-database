// 现成的数据库页，在后台安装时由插件管理加载。站点也可以不用它，照 index.js 自己写
import { h } from 'vue'
import { createDatabase, databasePlugin } from './index.js'
import { inZone, page, size } from './parts.js'

const big = n => n == null ? '大小未知' : size(n)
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
          k.button(open ? '收起' : '查看表', () => { k.s.open = open ? '' : p.name }, { 'aria-expanded': open, 'aria-label': `${open ? '收起' : '查看'} ${p.title} 的表` }),
          h('div', { class: 'bar', 'aria-hidden': 'true' }, h('i', { style: { width: `${(p.size || 0) / top * 100}%` } })),
          open && h('table', h('tbody', p.tables.map(t => h('tr', { key: t.name }, [h('td', t.name), h('td', many(t.rows)), h('td', big(t.size))]))))
        ])
      }
      return [
        h('dl', [fact('类型', `${kind} ${version}`), fact('总大小', big(all)), most && fact('连接', `${used} / ${most}`, tight), fact('缓存', cache || '内存')]),
        tight && h('p', { class: 'bad' }, '数据库连接即将用尽，用尽后部分访客将无法访问。请检查是否有其他程序连接此数据库'),
        pending.length ? h('p', { class: 'bad' }, `${pending.length} 项升级待执行：${pending.join('、')}。请在服务器上操作`) : h('p', { class: 'good' }, '没有待执行的数据库升级'),
        h('h3', '各插件占用空间'),
        plugins.length ? h('ul', plugins.map(line)) : k.none('暂无数据'),
        others.length > 0 && [
          h('h3', '未识别的表'),
          h('p', '可能属于站点本身，或由已卸载的插件保留。此处仅供查看，不能删除'),
          h('ul', others.map(t => h('li', { key: t.name }, [h('div', { class: 'what' }, [h('b', t.name), h('small', many(t.rows))]), h('span', { class: 'num' }, big(t.size))])))
        ]
      ]
    }
  })
}

export default host => databasePlugin({
  blocks: [{ id: 'all', path: '/database', title: '数据库', component: createPage(host), fits: ['page', 'settings'], perm: 'database:read' }]
})
