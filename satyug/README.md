# Satyug stage A

In-memory Mr. Happy loop for one Goa trip. A stay is written only after an approval row is accepted. A payment row is not created or marked paid in this slice.

```bash
node satyug/test/stage-a.test.ts
node satyug/src/cli.ts "Plan a private villa in Goa for friends, budget 30000 INR"
SATYUG_FACTS="4 people from 2026-12-01 to 2026-12-04" node satyug/src/cli.ts "Plan a private villa in Goa for friends, budget 30000 INR"
```

Inventory here is sample data. Street addresses are not stored on the public villa row.
