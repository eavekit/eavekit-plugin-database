// 数据库的前端：只有逻辑，页面由站点写。只能看，没有会改库的接口
import { definePlugin } from 'eavekit-web'

export const databasePlugin = ({ blocks = [] } = {}) => definePlugin({ name: 'database', protocol: '0.1', blocks })

// host.api 见协议第 10 节。plugins 每一条是 { name, title, size, rows, tables }，大的在前；others 是认不出是谁的表
// 大小是字节，看不出来的是空的；used、most 是连接数，SQLite 没有；cache 是谁在管缓存，空的就是框架自带的那份
export const createDatabase = ({ api }) => ({ load: () => api.get('/admin/database') })
