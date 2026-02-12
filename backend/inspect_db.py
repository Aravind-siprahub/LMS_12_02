import sqlite3
import os

# Path to db.sqlite3
db_path = os.path.join(os.getcwd(), 'db.sqlite3')

conn = sqlite3.connect(db_path)
cursor = conn.cursor()

cursor.execute("PRAGMA table_info(quiz_quiz)")
columns = cursor.fetchall()
found = False
with open('db_schema.txt', 'w') as f:
    for col in columns:
        f.write(f"Col: {col[1]} (Type: {col[2]}, NotNull: {col[3]}, Default: {col[4]})\n")
        if col[1] == 'auto_generate':
            found = True

    if found:
        f.write("\nFOUND: auto_generate column exists!\n")
    else:
        f.write("\nNOT FOUND: auto_generate column does not exist.\n")

conn.close()
