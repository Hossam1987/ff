# BESS Technical Scoring Tool — Vercel Ready

This is a Vite + React application ready to deploy on Vercel.

## Deploy on Vercel

1. Upload this folder to a GitHub repository.
2. In Vercel, choose **Add New Project**.
3. Import the repository.
4. Vercel should detect **Vite** automatically.
5. Use:
   - Build command: `npm run build`
   - Output directory: `dist`
6. Deploy.

## Local run

```bash
npm install
npm run dev
```

## Project basis included

- 225 MWh BOL
- 0.25C / 56.25 MW PCS
- 4-hour duration
- 33 kV MV switchgear POI
- Off-grid green ammonia application
- 50°C ambient design consideration
- SOH, RTE at MV POI, DoD and EOL oversizing equations

## Notes

The app stores scores in browser localStorage and supports CSV/JSON export.
