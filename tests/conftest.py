"""假站点用框架带的。默认用 SQLite，EAVEKIT_TEST_DB 指到别的数据库的空库就换成它，会清空那个库。"""

import pytest
from eavekit import testing
from eavekit.plugin import Plugin
from sqlalchemy import Column, Integer, MetaData, String, Table

from eavekit_database import Database

meta = MetaData()
notes = Table("notes_item", meta, Column("id", Integer, primary_key=True), Column("text", String(200)))


class Notes(Plugin):
    name = "notes"
    title = "便签"
    protocol = "0.1"
    metadata = meta


@pytest.fixture
def lab(tmp_path):
    with testing.lab(tmp_path, Database(), Notes()) as it:
        yield it


@pytest.fixture
def alone(tmp_path):
    """只装这一个，查说明和写法用。"""
    with testing.lab(tmp_path, Database()) as it:
        yield it


@pytest.fixture
def kit(alone):
    return alone.kit


@pytest.fixture
def site(alone):
    return alone.site
