
import os
import base64
import mysql.connector
from dotenv import load_dotenv

load_dotenv()


def get_db_connection():
    ssl_config = {}

    ca_base64 = os.getenv("DB_SSL_CA_BASE64")

    if ca_base64:
        ca_path = "/tmp/tidb-ca.pem"

        with open(ca_path, "wb") as ca_file:
            ca_file.write(base64.b64decode(ca_base64))

        ssl_config = {
            "ssl_ca": ca_path,
            "ssl_verify_cert": True,
            "ssl_verify_identity": True
        }

    elif os.getenv("DB_HOST", "localhost") not in (
        "localhost", "127.0.0.1"
    ):
        raise RuntimeError(
            "TiDB SSL CA certificate is missing. "
            "Set DB_SSL_CA_BASE64 in Render."
        )

    connection = mysql.connector.connect(
        host=os.getenv("DB_HOST", "localhost"),
        port=int(os.getenv("DB_PORT", "3306")),
        user=os.getenv("DB_USER", "root"),
        password=os.getenv("DB_PASSWORD", ""),
        database=os.getenv("DB_NAME", "ai_career_assistant"),
        **ssl_config
    )

    return connection
