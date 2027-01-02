import json

import pytest
from eavekit import cache, report, testing
from sqlalchemy import event, text

from eavekit_database import Database


def fill(lab, n=3):
    with lab.site.engine().begin() as c:
        c.execute(text("INSERT INTO notes_item (id, text) VALUES (:id, 'x')"), [{"id": i} for i in range(1, n + 1)])


def get(lab):
    got = lab.client("database:read").get("/admin/database")
    assert got.status_code == 200
    return got.json()


def test_what_it_says(lab):
    fill(lab)
    now = get(lab)
    assert now["kind"] in {"SQLite", "PostgreSQL", "MySQL", "MariaDB"} and now["version"] and now["size"] > 0 and now["pending"] == []
    by = {p["name"]: p for p in now["plugins"]}
    assert set(by) == {"notes", "eavekit"} and (by["notes"]["title"], by["eavekit"]["title"]) == ("便签", "框架")
    (one,) = by["notes"]["tables"]
    assert one["name"] == "notes_item" and by["notes"]["size"] == one["size"]
    if now["kind"] == "SQLite":
        assert one["rows"] == 3 and now["used"] is None
    else:
        assert 0 < now["used"] < now["most"] and now["tight"] is False


@pytest.mark.parametrize("who,code", [(None, 401), ("", 403), ("database:read", 200)])
def test_who_may(lab, who, code):
    assert lab.client(who).get("/admin/database").status_code == code


def test_tables_of_nobody(lab):
    with lab.site.engine().begin() as c:
        c.execute(text("CREATE TABLE old_notes (id INTEGER PRIMARY KEY)"))
    now = get(lab)
    assert [t["name"] for t in now["others"]] == ["old_notes"] and "old_notes" not in json.dumps(now["plugins"])


def test_not_counted_again_within_ten_seconds(lab, monkeypatch):
    asked, real = [], lab.kit.database
    monkeypatch.setattr(lab.kit, "database", lambda: asked.append(1) or real())
    assert get(lab) == get(lab) and len(asked) == 1
    lab.kit.service("cache").drop("database.look")
    get(lab)
    assert len(asked) == 2


def test_says_who_keeps_the_cache(tmp_path):
    with testing.lab(tmp_path, Database(), provide={"cache": cache.Memory()}) as it:
        assert get(it)["cache"] == "站点"


def test_built_in_cache(lab):
    assert get(lab)["cache"] == ""


def test_works_when_sizes_cannot_be_seen(lab, monkeypatch):
    real = report.sizes
    monkeypatch.setattr(report, "sizes", lambda conn: {n: (None, r) for n, (_, r) in real(conn).items()})
    assert all(p["size"] is None for p in get(lab)["plugins"])


@pytest.mark.parametrize("used,most,says", [(9, 100, False), (80, 100, True), (None, None, False)])
def test_warns_when_connections_run_out(lab, monkeypatch, used, most, says):
    monkeypatch.setattr(report, "about", lambda conn: ("PostgreSQL", "16.4", 1, used, most))
    with lab.site.session() as db:
        said = lab.kit.plugins[0].troubles(db)
    assert set(said) == ({"database connections"} if says else set())


def test_only_reads(lab):
    said = []
    event.listen(lab.site.engine(), "before_cursor_execute", lambda conn, cursor, line, *_: said.append(line.split()[0].upper()))
    get(lab)
    assert said and set(said) <= {"BEGIN", "SELECT", "SHOW", "PRAGMA", "SET", "SAVEPOINT", "RELEASE", "ROLLBACK"}


def test_in_english(lab):
    lab.site.languages = ("zh-CN", "en")
    me = lab.client("database:read")
    names = [[x["title"] for x in me.get("/admin/database", headers={"accept-language": x}).json()["plugins"]] for x in ("zh-CN", "en")]
    assert "框架" in names[0] and "Framework" in names[1]  # 缓存里两种语言分开放
