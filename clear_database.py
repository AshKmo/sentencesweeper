# small helper script to clear the database if needed

import sqlite3

with sqlite3.connect("SentSweep.db") as conn:
  conn.execute("drop table ss_users")
  conn.execute("drop table ss_sweeps")
  conn.commit()