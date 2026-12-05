
import mysql.connector
from db_connection import get_db_connection


connection = None
cursor = None

try:
    connection = get_db_connection()

    cursor = connection.cursor()

    query = """
        SELECT
            s.skill_id,
            s.skill_name,
            s.category,
            a.alias_name
        FROM skills s
        LEFT JOIN skill_aliases a
        ON s.skill_id = a.skill_id
        ORDER BY s.skill_id
    """

    cursor.execute(query)
    rows = cursor.fetchall()

    skill_catalog = {}

    for skill_id, skill_name, category, alias in rows:

        if skill_name not in skill_catalog:
            skill_catalog[skill_name] = {
                "id": skill_id,
                "category": category,
                "aliases": []
            }

        if alias:
            skill_catalog[skill_name]["aliases"].append(alias)

    print("\nSKILL CATALOG FROM DATABASE")
    print("-" * 45)

    for skill, details in skill_catalog.items():

        print("\nSkill:", skill)
        print("Category:", details["category"])
        print("Aliases:", details["aliases"])

    print("\nTotal Unique Skills:", len(skill_catalog))

except mysql.connector.Error as error:
    print("Database Error:", error)

finally:
    if cursor:
        cursor.close()

    if connection and connection.is_connected():
        connection.close()

