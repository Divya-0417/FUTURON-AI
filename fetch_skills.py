
import mysql.connector
from getpass import getpass

try:
    connection = mysql.connector.connect(
        host="localhost",
        port=3306,
        user="root",
        password=getpass("Enter MySQL password: "),
        database="ai_career_assistant"
    )

    cursor = connection.cursor()

    query = """
        SELECT
            s.skill_name,
            s.category,
            a.alias_name
        FROM skills s
        LEFT JOIN skill_aliases a
        ON s.skill_id = a.skill_id
        ORDER BY s.skill_name;
    """

    cursor.execute(query)
    rows = cursor.fetchall()

    skill_data = {}

    for skill_name, category, alias in rows:

        if skill_name not in skill_data:
            skill_data[skill_name] = {
                "category": category,
                "aliases": []
            }

        if alias:
            skill_data[skill_name]["aliases"].append(alias)

    print("\nSKILLS AND THEIR ALIASES")
    print("=" * 50)

    for skill_name, details in skill_data.items():

        print(f"\nSkill: {skill_name}")
        print(f"Category: {details['category']}")
        print(f"Aliases: {details['aliases']}")

    print("\nTotal Canonical Skills:", len(skill_data))

    cursor.close()
    connection.close()

except mysql.connector.Error as error:
    print("Database Error:", error)
