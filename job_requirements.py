
import mysql.connector
from db_connection import get_db_connection


def get_job_requirements():

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        query = """
            SELECT
                r.role_name,
                js.source_name,
                sk.skill_name,
                rs.importance,
                rs.weight

            FROM role_skill_requirements rs

            JOIN job_sources js
                ON rs.source_id = js.source_id

            JOIN job_roles r
                ON js.role_id = r.role_id

            JOIN skills sk
                ON rs.skill_id = sk.skill_id

            ORDER BY r.role_name, js.source_name, sk.skill_name
        """

        cursor.execute(query)
        rows = cursor.fetchall()

        requirements = {}

        for role, source, skill, importance, weight in rows:

            if role not in requirements:
                requirements[role] = {}

            if source not in requirements[role]:
                requirements[role][source] = []

            requirements[role][source].append({
                "skill": skill,
                "importance": importance,
                "weight": float(weight)
            })

        return requirements

    except mysql.connector.Error as error:
        print("Database Error:", error)
        return {}

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


if __name__ == "__main__":

    job_data = get_job_requirements()

    print("\nJOB REQUIREMENTS FROM DATABASE")
    print("=" * 55)

    for role, sources in job_data.items():

        print("\nJOB ROLE:", role)

        for source, skills in sources.items():

            print("\nSource:", source)

            for item in skills:
                print(
                    "-", item["skill"],
                    "|", item["importance"],
                    "| Weight:", item["weight"]
                )

    print("\nTotal Job Roles:", len(job_data))

