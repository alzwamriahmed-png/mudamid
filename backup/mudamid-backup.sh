#!/usr/bin/env bash
set -Eeuo pipefail
umask 077

: "${SUPABASE_DB_URL:?Set SUPABASE_DB_URL to the database connection string from Supabase > Connect}"
: "${S3_ACCESS_KEY_ID:?Set S3_ACCESS_KEY_ID from Supabase Storage > S3 Configuration}"
: "${S3_SECRET_ACCESS_KEY:?Set S3_SECRET_ACCESS_KEY from Supabase Storage > S3 Configuration}"
: "${S3_REGION:?Set S3_REGION from Supabase Storage > S3 Configuration}"
: "${BACKUP_PASSPHRASE:?Set a long unique BACKUP_PASSPHRASE (at least 24 characters)}"

if [ "${#BACKUP_PASSPHRASE}" -lt 24 ]; then
  echo "BACKUP_PASSPHRASE must be at least 24 characters." >&2
  exit 1
fi

PROJECT_REF="xtwsdhpwqfozxmxbyvyu"
BUCKET="mudamid-files"
S3_ENDPOINT="https://${PROJECT_REF}.supabase.co/storage/v1/s3"
BACKUP_DIR="${BACKUP_DIR:-$HOME/MUDAMID-Backups}"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
WORK_DIR="$(mktemp -d)"
RCLONE_CONFIG_FILE="$WORK_DIR/rclone.conf"
ARCHIVE="$BACKUP_DIR/mudamid-${STAMP}.tar.gz.enc"

cleanup() {
  rm -rf "$WORK_DIR"
}
trap cleanup EXIT

for tool in supabase docker rclone openssl tar; do
  command -v "$tool" >/dev/null 2>&1 || {
    echo "Missing required tool: $tool" >&2
    exit 1
  }
done

mkdir -p "$BACKUP_DIR" "$WORK_DIR/database" "$WORK_DIR/storage"
chmod 700 "$BACKUP_DIR"

cat > "$RCLONE_CONFIG_FILE" <<EOF
[storage]
type = s3
provider = Other
access_key_id = ${S3_ACCESS_KEY_ID}
secret_access_key = ${S3_SECRET_ACCESS_KEY}
endpoint = ${S3_ENDPOINT}
region = ${S3_REGION}
force_path_style = true
EOF
chmod 600 "$RCLONE_CONFIG_FILE"

echo "1/4 Exporting database roles, schema, and data..."
supabase db dump --remote="$SUPABASE_DB_URL" -f "$WORK_DIR/database/roles.sql" --role-only
supabase db dump --remote="$SUPABASE_DB_URL" -f "$WORK_DIR/database/schema.sql"
supabase db dump --remote="$SUPABASE_DB_URL" -f "$WORK_DIR/database/data.sql" --use-copy --data-only

echo "2/4 Downloading all files from the private Storage bucket..."
RCLONE_CONFIG="$RCLONE_CONFIG_FILE" rclone copy "storage:$BUCKET" "$WORK_DIR/storage/$BUCKET" --checkers 4 --transfers 2 --create-empty-src-dirs

echo "3/4 Writing a manifest..."
{
  echo "Backup UTC: $STAMP"
  echo "Project ref: $PROJECT_REF"
  echo "Storage bucket: $BUCKET"
  echo "Database files: roles.sql, schema.sql, data.sql (application database schemas)"
  echo "Storage file contents: included recursively"
  echo
  echo "The archive contains private employee work records and uploaded evidence."
  echo "Keep the encrypted archive private and never commit it to a source-code repository."
} > "$WORK_DIR/README-BACKUP.txt"

echo "4/4 Encrypting the complete backup..."
mkdir -p "$(dirname "$ARCHIVE")"
tar -czf - -C "$WORK_DIR" database storage README-BACKUP.txt |
  openssl enc -aes-256-cbc -pbkdf2 -iter 600000 -salt -pass env:BACKUP_PASSPHRASE -out "$ARCHIVE"

if command -v sha256sum >/dev/null 2>&1; then
  sha256sum "$ARCHIVE" > "$ARCHIVE.sha256"
else
  shasum -a 256 "$ARCHIVE" > "$ARCHIVE.sha256"
fi
chmod 600 "$ARCHIVE" "$ARCHIVE.sha256"

echo "Backup completed:"
echo "$ARCHIVE"
echo "$ARCHIVE.sha256"
echo "Verify it before moving it to a separate private location."
