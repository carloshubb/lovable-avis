# Database Migration Helper

This project includes a helper script to easily push Supabase migrations to your database.

## Quick Start

1. **Create your `.env` file:**
   ```bash
   cp .env.example .env
   ```

2. **Add your Supabase Access Token:**
   - Get your token from: https://supabase.com/dashboard/account/tokens
   - Open `.env` and replace `your_access_token_here` with your actual token

3. **Run the migration:**
   ```bash
   npm run migrate
   ```

That's it! The script will:
- Log you into Supabase
- Link to your project
- Push all pending migrations

## Manual Migration (Alternative)

If you prefer to run migrations manually:

1. **Login to Supabase:**
   ```bash
   npx supabase login --token YOUR_TOKEN
   ```

2. **Link to your project:**
   ```bash
   npx supabase link --project-ref pckdoteovvzvvancipbx
   ```

3. **Push migrations:**
   ```bash
   npx supabase db push
   ```

## Security Note

⚠️ **Never commit your `.env` file to git!** It contains sensitive credentials.

The `.env` file is already in `.gitignore` to protect your secrets. Only `.env.example` (with placeholders) is committed to the repository.

## Troubleshooting

- **"Cannot find project ref"**: Make sure you've run `supabase link` first
- **"Access token invalid"**: Generate a new token from the Supabase dashboard
- **"Migration failed"**: Check that your database is accessible and you have the correct permissions


