#!/usr/bin/env node

/**
 * Migration Helper Script
 * 
 * This script helps you easily push Supabase migrations to your database.
 * 
 * Usage:
 *   npm run migrate
 *   or
 *   node scripts/migrate.js
 * 
 * Make sure you have:
 *   1. Created a .env file from .env.example
 *   2. Added your SUPABASE_ACCESS_TOKEN to .env
 */

import { execSync } from 'child_process';
import { readFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rootDir = join(__dirname, '..');

// Load environment variables from .env file
function loadEnv() {
  const envPath = join(rootDir, '.env');
  if (!existsSync(envPath)) {
    console.error('❌ .env file not found!');
    console.log('📝 Please create a .env file from .env.example:');
    console.log('   cp .env.example .env');
    console.log('   Then add your SUPABASE_ACCESS_TOKEN');
    process.exit(1);
  }

  const envContent = readFileSync(envPath, 'utf-8');
  const env = {};
  
  envContent.split('\n').forEach(line => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const [key, ...valueParts] = trimmed.split('=');
      if (key && valueParts.length > 0) {
        env[key.trim()] = valueParts.join('=').trim();
      }
    }
  });

  return env;
}

async function runMigration() {
  console.log('🚀 Starting Supabase migration...\n');

  const env = loadEnv();
  const token = env.SUPABASE_ACCESS_TOKEN;
  const projectRef = env.SUPABASE_PROJECT_REF || 'pckdoteovvzvvancipbx';

  if (!token || token === 'your_access_token_here') {
    console.error('❌ SUPABASE_ACCESS_TOKEN not set in .env file!');
    console.log('📝 Please add your token to .env:');
    console.log('   SUPABASE_ACCESS_TOKEN=your_actual_token_here');
    console.log('\n💡 Get your token from: https://supabase.com/dashboard/account/tokens');
    process.exit(1);
  }

  try {
    console.log('1️⃣ Logging in to Supabase...');
    execSync(`npx supabase login --token "${token}"`, {
      stdio: 'inherit',
      cwd: rootDir
    });

    console.log('\n2️⃣ Linking to project...');
    execSync(`npx supabase link --project-ref ${projectRef}`, {
      stdio: 'inherit',
      cwd: rootDir
    });

    console.log('\n3️⃣ Pushing migrations...');
    execSync('npx supabase db push', {
      stdio: 'inherit',
      cwd: rootDir
    });

    console.log('\n✅ Migration completed successfully!');
    console.log('🎉 Your database is now updated.');
  } catch (error) {
    console.error('\n❌ Migration failed!');
    console.error('Error:', error.message);
    process.exit(1);
  }
}

runMigration();


