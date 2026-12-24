# MUDAMID — secure backup procedure

This backup is designed to preserve **both database records and uploaded work evidence**. It does not delete, move, compress, or alter anything in the live Supabase project.

## What it saves

- PostgreSQL roles, schema, and data exports.
- The Auth/Storage schema definitions export for review during a restore.
- Every object in the private `mudamid-files` bucket, including nested folders.
- An encrypted archive and SHA-256 checksum.

**Important:** Supabase database dumps do not by themselves preserve the actual Storage file contents. The script downloads the Storage bucket separately. The archive is encrypted before it is written. This logical backup focuses on application work data; Supabase-managed Auth settings, API keys, and login credentials are not included in the CLI dump. The live project remains unchanged.

## One-time setup (desktop required)

1. Install Docker Desktop, Supabase CLI, rclone, and OpenSSL.
2. In Supabase Dashboard, open **Storage → Configuration → S3**. Enable the S3 protocol if it is not enabled, create an access-key pair, and note the region. Save the secret key privately; it is shown only when created.
3. In Supabase Dashboard, use **Connect** to copy the database connection string. Use the session pooler or direct connection string and keep its password private.
4. Put `backup/mudamid-backup.sh` on your computer. Do not put any passwords or access keys in GitHub.
5. In a terminal, set the following environment variables (use your own secret values; do not paste them into ChatGPT or commit them):
   - `SUPABASE_DB_URL`
   - `S3_ACCESS_KEY_ID`
   - `S3_SECRET_ACCESS_KEY`
   - `S3_REGION`
   - `BACKUP_PASSPHRASE` — use a unique, long passphrase and store it separately from the archive.
6. Run:
   ```bash
   chmod 700 backup/mudamid-backup.sh
   ./backup/mudamid-backup.sh
   ```

The script writes encrypted backups under `~/MUDAMID-Backups` by default. You can set `BACKUP_DIR` to another private folder.

## Verify and store safely

- Keep the `.tar.gz.enc` archive and its `.sha256` file together.
- Verify the checksum with `sha256sum -c <archive-name>.sha256`.
- Store a copy outside the computer, such as a private iCloud Drive or Google Drive folder, with account MFA enabled.
- Keep the passphrase in a password manager, separately from the archive.
- Run a backup after major app/database changes and at least weekly once the process is operational.
- Do not upload the archive to this public source-code repository, and do not put database credentials in the script or repository.

## Restore warning

Do not restore over the live project as a test. First restore into a separate isolated test database, verify key table counts and file access, then plan a controlled production recovery. The database dump does not include Supabase-managed Auth configuration or API keys. If a full project migration is ever needed, handle Auth users, project settings, and Storage policies as a separate reviewed migration. Do not blindly restore over the live project.

## Current status

This repository contains the backup script and instructions, but a backup has **not** yet been run. It needs your private database connection string, S3 access keys, and encryption passphrase on your own computer. No credentials are requested or stored here.
