"""看一眼数据库。只读：不执行别人给的 SQL，不删表，不改数据库地址，也不做升级。"""

import json

from eavekit import Permission, Plugin, i18n, report
from fastapi import APIRouter

from .text import T

KEEP = 10 / 60  # 看一次要把每张表都数一遍，十秒内再来看的给同一份


class Database(Plugin):
    name = "database"
    title = "数据库"
    tags = ("数据", "后台")
    protocol = "0.1"
    version = "0.1.2"
    project = "eavekit/eavekit-plugin-database"
    uses = ("cache",)
    permissions = (Permission("database:read", T("perm.read"), T("plugin.title")),)
    slots = {"monitor.checks": "troubles"}

    def setup(self, kit):
        self.kit = kit

    def troubles(self, db):
        """只问连接数，不数表，告警插件常来问也不碍事。"""
        kind, version, size, used, most = report.about(db.connection())
        if report.Database(kind, version, size, (), {}, [], used, most).tight:
            return {"database connections": T("tight", used=used, most=most)}
        return {}

    def look(self):
        cache = self.kit.service("cache")
        if kept := cache.get("database.look", i18n.current()):
            return json.loads(kept)
        now = self.kit.database()
        names = {p.name: i18n.about(p)[0] or p.name for p in [*(b.plugin for b in self.kit.broken.values()), *self.kit.plugins]} | {"eavekit": T("framework")}
        whose = {}
        for t in now.tables:
            whose.setdefault(t.plugin, []).append({"name": t.name, "size": t.size, "rows": t.rows})
        others = whose.pop("", [])
        plugins = [{"name": n, "title": names.get(n, n), "size": total(ts, "size"), "rows": total(ts, "rows"), "tables": ts} for n, ts in whose.items()]
        plugins.sort(key=lambda p: -(p["size"] or 0))
        by = self.kit.owner("cache")
        out = {"kind": now.kind, "version": now.version, "size": now.size, "used": now.used, "most": now.most, "tight": now.tight, "pending": now.pending,
               "cache": names.get(by.name, by.name) if by else T("site") if self.kit.gives("cache") else "", "plugins": plugins, "others": others}
        out = i18n.local(out)
        cache.put("database.look", i18n.current(), json.dumps(out), KEEP)
        return out

    def routers(self):
        api = APIRouter()

        @api.get("/admin/database")
        def look(me=self.kit.host.user("database:read")):
            """哪种数据库、多大、连接用了几条、升级做完没有，每个插件的表占多少"""
            return self.look()

        return [api]


def total(tables, what):
    """有一张看不出来，合计也说不准，给空的。"""
    every = [t[what] for t in tables]
    return None if None in every else sum(every)
