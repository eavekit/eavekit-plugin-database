<img src="docs/banner.svg" width="100%" alt="数据库：谁占得多，一眼看清">

# 数据库

查看数据库容量、各插件占用和连接数。

## 做什么

- 哪种数据库、哪一版、一共占多少，连接用了几条、最多几条。
- 每个插件的表一共多大、多少行，点开能看到每一张。
- 认不出是谁的表单独列着，多半是站点自己的，或者卸掉的插件留下的。
- 还有升级没做的，写明缺哪一样。
- 连接快用完了，会交给告警插件。

不做的：执行 SQL、删表、改数据库地址、替你升级。这些都留在服务器上做，网页上点错了收不回来。

## 安装和开关

```bash
pip install vendor/*.whl
```

```python
kit = Kit(Site(), [Database()])
```

页面用现成的：`import database from 'eavekit-database-web/page.js'`，把 `database(host)` 放进 `createKit` 的 `plugins`。装了插件管理的站点，在后台装上就有。

要协议 0.1，SQLite、PostgreSQL、MySQL、MariaDB 都行，不用参数。站点平时用的数据库账号就够，不用另外给权限。

- MySQL、MariaDB 和 PostgreSQL 的行数是数据库估的，刚写进去的可能还没算上。
- 有的 Python 自带的 SQLite 看不出每张表多大，页面上会写“大小未知”。

不要它：从清单里去掉，重启。

## 依赖

- 有就用的：能力 `cache`，十秒内再来看的给同一份，不会每次都把表数一遍。没装缓存插件就用框架自带的。
- 给别人用的：往公共位置 `monitor.checks` 放了连接快用完，由告警插件来问。没装告警也能跑，只是没人说。

## 设置

没有。

## 权限

| 键 | 能做什么 | 建议给谁 |
|---|---|---|
| `database:read` | 查看数据库容量和连接数 | 管理员 |

## 接口

| 接口 | 谁能调 | 做什么 |
|---|---|---|
| `GET /admin/database` | `database:read` | 哪种数据库、多大、连接用了几条、升级做完没有，每个插件的表占多少 |

## 数据表

没有。只读别人的表有多大、多少行，不读内容。

## 停用和移除

去掉就没了，什么都不留。

## 升级记录

### 0.1.1

后台的按钮、提示、报错和设置名换成软件里通行的说法，例如“看表”改成“查看表”。设置的键、存着的值和接口都没有变，不用重新填。

最低要求没有变，没有升级步骤，能直接退回 0.1.0。

### 0.1.0

第一版。要框架 0.1.25。没有表，也没有升级步骤，随时能去掉。

## 动手改

```bash
pip install vendor/*.whl
pip install --find-links vendor -e '.[dev]'
pytest && (cd web && node --test)
```

换成 PostgreSQL、MySQL 或 MariaDB 再测一遍。会清空那个库，只能指向专门测试用的空库：

```bash
EAVEKIT_TEST_DB=postgresql+psycopg://用户:密码@127.0.0.1/空库 pytest
```

[怎么测](https://github.com/eavekit/eavekit/blob/main/docs/test-a-plugin.md) · [怎么发版](https://github.com/eavekit/eavekit/blob/main/docs/release.md)

许可证：[Apache-2.0](LICENSE)。
