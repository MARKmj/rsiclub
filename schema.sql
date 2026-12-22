CREATE TABLE IF NOT EXISTS hits(id TEXT PRIMARY KEY, ts INTEGER, sid TEXT, page TEXT, action TEXT, channel TEXT, campaign TEXT, detail TEXT, seconds INTEGER, depth INTEGER);
CREATE INDEX IF NOT EXISTS hit_time ON hits(ts);
