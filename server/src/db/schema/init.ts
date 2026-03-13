import Database from 'better-sqlite3'
import { env } from '../../config/env.js'
import { mkdirSync } from 'fs'
import { dirname } from 'path'

export async function initDatabase() {
  mkdirSync(dirname(env.DATABASE_URL), { recursive: true })
  const sqlite = new Database(env.DATABASE_URL)
  sqlite.pragma('journal_mode = WAL')
  sqlite.pragma('foreign_keys = ON')

  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE,
      phone TEXT UNIQUE,
      username TEXT UNIQUE,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      address TEXT,
      city TEXT,
      state TEXT,
      zip TEXT,
      date_of_birth TEXT,
      ssn_last_four TEXT,
      avatar_url TEXT,
      role TEXT NOT NULL DEFAULT 'customer',
      email_verified INTEGER DEFAULT 0,
      phone_verified INTEGER DEFAULT 0,
      paperless_enrolled INTEGER DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS agents (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      avatar_url TEXT,
      license_number TEXT,
      license_state TEXT,
      region TEXT,
      agency_name TEXT,
      phone TEXT,
      commission_rate REAL DEFAULT 0.1,
      status TEXT NOT NULL DEFAULT 'active',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS refresh_tokens (
      id TEXT PRIMARY KEY,
      token_hash TEXT NOT NULL,
      user_id TEXT,
      agent_id TEXT,
      expires_at TEXT NOT NULL,
      revoked INTEGER DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS policies (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      agent_id TEXT,
      type TEXT NOT NULL,
      display_name TEXT NOT NULL,
      policy_number TEXT NOT NULL UNIQUE,
      status TEXT NOT NULL DEFAULT 'active',
      premium INTEGER NOT NULL,
      premium_frequency TEXT NOT NULL DEFAULT 'yearly',
      deductible INTEGER DEFAULT 0,
      coverage_limit INTEGER DEFAULT 0,
      valid_from TEXT NOT NULL,
      valid_until TEXT NOT NULL,
      auto_renew INTEGER DEFAULT 1,
      icon TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS policy_coverages (
      id TEXT PRIMARY KEY,
      policy_id TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      limit_amount INTEGER DEFAULT 0,
      deductible_amount INTEGER DEFAULT 0,
      is_included INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS policy_documents (
      id TEXT PRIMARY KEY,
      policy_id TEXT NOT NULL,
      type TEXT NOT NULL,
      filename TEXT NOT NULL,
      file_size INTEGER DEFAULT 0,
      storage_path TEXT,
      uploaded_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS endorsements (
      id TEXT PRIMARY KEY,
      policy_id TEXT NOT NULL,
      requested_by TEXT NOT NULL,
      type TEXT NOT NULL,
      description TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      effective_date TEXT,
      created_at TEXT NOT NULL,
      resolved_at TEXT,
      resolved_by TEXT
    );

    CREATE TABLE IF NOT EXISTS claims (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      policy_id TEXT NOT NULL,
      claim_number TEXT NOT NULL UNIQUE,
      type TEXT NOT NULL,
      description TEXT,
      incident_date TEXT,
      incident_location TEXT,
      filed_date TEXT NOT NULL,
      amount_claimed INTEGER DEFAULT 0,
      amount_approved INTEGER,
      status TEXT NOT NULL DEFAULT 'reported',
      estimated_resolution TEXT,
      assigned_agent_id TEXT,
      adjuster_name TEXT,
      repair_shop TEXT,
      rental_coverage TEXT,
      settlement_method TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS claim_steps (
      id TEXT PRIMARY KEY,
      claim_id TEXT NOT NULL,
      label TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      completed_at TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS claim_documents (
      id TEXT PRIMARY KEY,
      claim_id TEXT NOT NULL,
      type TEXT NOT NULL,
      filename TEXT NOT NULL,
      file_type TEXT,
      file_size INTEGER DEFAULT 0,
      storage_path TEXT,
      uploaded_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS claim_notes (
      id TEXT PRIMARY KEY,
      claim_id TEXT NOT NULL,
      author_type TEXT NOT NULL,
      author_id TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      policy_id TEXT NOT NULL,
      invoice_id TEXT,
      amount INTEGER NOT NULL,
      due_date TEXT NOT NULL,
      paid_date TEXT,
      type TEXT NOT NULL DEFAULT 'monthly',
      status TEXT NOT NULL DEFAULT 'pending',
      payment_method_id TEXT,
      transaction_ref TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS payment_methods (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'credit',
      bank_name TEXT NOT NULL,
      last_four_digits TEXT NOT NULL,
      expiry_month INTEGER,
      expiry_year INTEGER,
      is_default INTEGER DEFAULT 0,
      auto_pay_enabled INTEGER DEFAULT 0,
      nickname TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS invoices (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      policy_id TEXT NOT NULL,
      invoice_number TEXT NOT NULL UNIQUE,
      amount INTEGER NOT NULL,
      tax INTEGER DEFAULT 0,
      total INTEGER NOT NULL,
      due_date TEXT NOT NULL,
      paid_date TEXT,
      status TEXT NOT NULL DEFAULT 'sent',
      items TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS quotes (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      type TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'draft',
      profile_data TEXT,
      created_at TEXT NOT NULL,
      expires_at TEXT
    );

    CREATE TABLE IF NOT EXISTS quote_plans (
      id TEXT PRIMARY KEY,
      quote_id TEXT NOT NULL,
      plan_name TEXT NOT NULL,
      premium INTEGER NOT NULL,
      premium_frequency TEXT NOT NULL DEFAULT 'yearly',
      deductible INTEGER DEFAULT 0,
      coverage_limit INTEGER DEFAULT 0,
      features TEXT,
      recommended INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS activities (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      agent_id TEXT,
      entity_type TEXT,
      entity_id TEXT,
      title TEXT NOT NULL,
      description TEXT,
      color TEXT DEFAULT 'blue',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      agent_id TEXT,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'info',
      category TEXT DEFAULT 'system',
      read INTEGER DEFAULT 0,
      action_url TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      actor_type TEXT NOT NULL,
      actor_id TEXT NOT NULL,
      action TEXT NOT NULL,
      entity_type TEXT,
      entity_id TEXT,
      old_value TEXT,
      new_value TEXT,
      ip_address TEXT,
      created_at TEXT NOT NULL
    );
  `)

  sqlite.close()
}
