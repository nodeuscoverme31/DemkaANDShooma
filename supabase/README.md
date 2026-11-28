# Database change protocol

Baseline metadata is not a restorable backup. Never commit user data or secrets. Before schema changes inspect live schema and grants, save reviewed forward migration and rollback procedure, test with synthetic data where possible, obtain approval for production changes, apply migration and verify RLS and application behavior. Keep deployed Edge Function source versioned. Revert code separately from database; avoid destructive rollback that loses new user data. Production backups and restore capability must be verified separately.
