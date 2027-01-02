<img src="docs/banner.svg" width="100%" alt="Database: see at a glance what takes up the most space">

# Database

[简体中文](README.md) | English

[![Version](https://img.shields.io/github/v/release/eavekit/eavekit-plugin-database?label=Version)](https://github.com/eavekit/eavekit-plugin-database/releases/latest)
[![Tests](https://img.shields.io/github/actions/workflow/status/eavekit/eavekit-plugin-database/check.yml?event=pull_request&label=Tests)](https://github.com/eavekit/eavekit-plugin-database/actions/workflows/check.yml)
[![Framework](https://img.shields.io/badge/dynamic/regex?url=https%3A%2F%2Fraw.githubusercontent.com%2Feavekit%2Feavekit-plugin-database%2Fmain%2Fpyproject.toml&search=eavekit%3E%3D%28%5B0-9.%5D%2B%29&replace=%E2%89%A5%20$1&label=Framework&color=blue)](https://github.com/eavekit/eavekit/releases)
[![Python](https://img.shields.io/python/required-version-toml?tomlFilePath=https%3A%2F%2Fraw.githubusercontent.com%2Feavekit%2Feavekit-plugin-database%2Fmain%2Fpyproject.toml&label=Python)](https://www.python.org/downloads/)
[![License](https://img.shields.io/github/license/eavekit/eavekit-plugin-database?label=License)](LICENSE)

See your database size, how much each plugin uses, and the number of connections.

## What it does

- Shows the database type, version, total size, current connections and connection limit.
- Shows the size and row count of each plugin's tables. Expand a plugin to see every table.
- Lists tables it can't match to a plugin separately. They usually belong to the site itself or were left by a removed plugin.
- Lists what's missing when a database upgrade isn't finished.
- Reports to the Alerts plugin when connections are about to run out.
- Available in Simplified Chinese and English.

It doesn't run SQL, drop tables, change the database address or run upgrades. Those can't be undone, so do them on the server.

## Install and turn on

Requires protocol 0.1 and framework 0.1.32. Supports SQLite, PostgreSQL, MySQL and MariaDB. Creating the plugin takes no arguments. It uses the site's existing database account, with no extra privileges.

```bash
pip install vendor/*.whl
```

```python
kit = Kit(Site(), [Database()])
```

On a site with Plugin Manager, install it from the admin panel and it's ready to use. To add the page yourself:

```js
import database from 'eavekit-database-web/page.js'
```

Put `database(host)` in the `plugins` of `createKit`.

- Row counts on MySQL, MariaDB and PostgreSQL are the database's own estimates and may not include data that was just written.
- Some versions of SQLite that come with Python can't report the size of each table. The page then shows “Size unknown”.

To stop using it, remove the plugin from the list and restart.

## Dependencies

No other plugin is required.

- Optional: with the `cache` capability, views within 10 seconds return the same result, so the same numbers aren't counted again. Without a cache plugin, the framework's built-in cache is used.
- For other plugins: when connections are about to run out, it reports that in `monitor.checks`, which the Alerts plugin reads. Without Alerts everything still works, but no alerts are sent.

## Settings

None.

## Permissions

| Key | What it allows | Suggested for |
|---|---|---|
| `database:read` | View database size and connections | Administrators |

## API

| Route | Who can call it | What it does |
|---|---|---|
| `GET /admin/database` | `database:read` | Returns the database type, size, number of connections, whether upgrades are finished, and how much each plugin's tables use |

## Tables

None. It reads only the size and row count of other tables, never their contents.

## Disable and remove

Once disabled, it leaves no data behind.

## Upgrade notes

For what changed in each version, how to upgrade and whether you can roll back, see [CHANGELOG.md](CHANGELOG.md) (Chinese).

## Development

```bash
pip install vendor/*.whl
pip install --find-links vendor -e '.[dev]'
pytest && (cd web && node --test)
```

Testing on PostgreSQL, MySQL or MariaDB wipes the target database, so point it only at an empty one kept for testing:

```bash
EAVEKIT_TEST_DB=postgresql+psycopg://user:password@127.0.0.1/empty pytest
```

[Testing](https://github.com/eavekit/eavekit/blob/main/docs/en/test-a-plugin.md) · [Releasing](https://github.com/eavekit/eavekit/blob/main/docs/release.md) (Chinese)

## License

[Apache-2.0](LICENSE)
