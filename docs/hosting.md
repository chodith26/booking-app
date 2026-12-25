# Hosting Notes

Last checked: 25 December 2026

## Hosting comparison

| Host | Facts | Decision |
|---|---|---|
| Neon (Postgres) | Free: 1 GB storage per project, 100 CU-hours/month. Compute scales to zero after 5 minutes; this cannot be disabled on Free. Wake-up typically takes a few hundred milliseconds. | Selected |
| Render (Web) | Free web services spin down after 15 minutes idle and take about 1 minute to wake. 750 free instance hours per workspace/month. | Selected |
| Render (Postgres) | Free databases expire 30 days after creation. | Not selected |
| Supabase | Free projects may pause after 7 days of low activity; restoration is possible for up to a year. Official policy still to be rechecked. | Not selected |

## Items still to verify

- Whether Render requires a payment card.
- Neon's available regions and Render's available regions.
- Best matching regions for the application and database.
- Actual Neon cold-start time from this application.

## Deployment measurements

To be completed after deployment.