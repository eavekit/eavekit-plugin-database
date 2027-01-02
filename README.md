<img src="docs/banner.svg" width="100%" alt="数据库：谁占得多，一眼看清">

# 数据库

简体中文 | [English](README.en.md)

[![版本](https://img.shields.io/github/v/release/eavekit/eavekit-plugin-database?label=%E7%89%88%E6%9C%AC)](https://github.com/eavekit/eavekit-plugin-database/releases/latest)
[![测试](https://img.shields.io/github/actions/workflow/status/eavekit/eavekit-plugin-database/check.yml?event=pull_request&label=%E6%B5%8B%E8%AF%95)](https://github.com/eavekit/eavekit-plugin-database/actions/workflows/check.yml)
[![框架](https://img.shields.io/badge/dynamic/regex?url=https%3A%2F%2Fraw.githubusercontent.com%2Feavekit%2Feavekit-plugin-database%2Fmain%2Fpyproject.toml&search=eavekit%3E%3D%28%5B0-9.%5D%2B%29&replace=%E2%89%A5%20$1&label=%E6%A1%86%E6%9E%B6&color=blue)](https://github.com/eavekit/eavekit/releases)
[![Python](https://img.shields.io/python/required-version-toml?tomlFilePath=https%3A%2F%2Fraw.githubusercontent.com%2Feavekit%2Feavekit-plugin-database%2Fmain%2Fpyproject.toml&label=Python)](https://www.python.org/downloads/)
[![许可证](https://img.shields.io/github/license/eavekit/eavekit-plugin-database?label=%E8%AE%B8%E5%8F%AF%E8%AF%81)](LICENSE)

查看数据库容量、各插件占用和连接数。

## 做什么

- 查看数据库类型、版本、总容量、当前连接数和连接上限。
- 查看每个插件的数据表容量和行数，展开后显示每一张表。
- 单独列出无法识别归属的表，通常属于站点自身，或由已卸载的插件留下。
- 数据库升级未完成时，列出缺少的内容。
- 连接即将用尽时交给告警插件。
- 界面支持简体中文和英文。

不支持：执行 SQL、删除表、修改数据库地址和执行升级。这些操作无法撤销，需要在服务器上进行。

## 安装和开关

需要协议 0.1、框架 0.1.32，支持 SQLite、PostgreSQL、MySQL 和 MariaDB，创建插件时无需参数。使用站点现有的数据库账号即可，无需额外授权。

```bash
pip install vendor/*.whl
```

```python
kit = Kit(Site(), [Database()])
```

安装了插件管理的站点，在后台安装后即可使用。自行接入页面时：

```js
import database from 'eavekit-database-web/page.js'
```

将 `database(host)` 放进 `createKit` 的 `plugins`。

- MySQL、MariaDB 和 PostgreSQL 的行数由数据库估算，可能不含刚写入的数据。
- 部分 Python 内置的 SQLite 无法读取每张表的容量，页面显示“大小未知”。

停用：从清单中移除插件，然后重启。

## 依赖

没有必须安装的插件。

- 可选：能力 `cache`，10 秒内重复查看时返回同一份结果，避免反复统计。没有安装缓存插件时使用框架内置的缓存。
- 提供给其他插件：连接即将用尽时，在 `monitor.checks` 中报告，由告警插件读取。没有安装告警插件时不影响使用，只是不发送告警。

## 设置

没有。

## 权限

| 键 | 能做什么 | 建议给谁 |
|---|---|---|
| `database:read` | 查看数据库容量和连接数 | 管理员 |

## 接口

| 接口 | 谁能调 | 做什么 |
|---|---|---|
| `GET /admin/database` | `database:read` | 返回数据库类型、容量、连接数、升级是否完成，以及每个插件的数据表占用 |

## 数据表

没有。只读取其他数据表的容量和行数，不读取内容。

## 停用和移除

停用后不留下任何数据。

## 升级记录

### 0.1.2

各版本的更新内容、升级方法和能否回退，见 [CHANGELOG.md](CHANGELOG.md)。

## 开发

```bash
pip install vendor/*.whl
pip install --find-links vendor -e '.[dev]'
pytest && (cd web && node --test)
```

使用 PostgreSQL、MySQL 或 MariaDB 测试时，会清空目标数据库，只能指向专用的空库：

```bash
EAVEKIT_TEST_DB=postgresql+psycopg://用户:密码@127.0.0.1/空库 pytest
```

[测试方法](https://github.com/eavekit/eavekit/blob/main/docs/test-a-plugin.md) · [发版方法](https://github.com/eavekit/eavekit/blob/main/docs/release.md)

## 许可证

[Apache-2.0](LICENSE)
