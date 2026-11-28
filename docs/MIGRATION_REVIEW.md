# Migration review checklist

- Review schema, indexes, constraints, concurrency behavior and locks.
- Verify compatibility with existing data and least-privilege permissions.
- Run on an isolated fresh database and a representative existing database.
- Document rollback or forward repair, backups, and restoration test results.
- Require independent review before protected-branch merge; do not fabricate approval.
