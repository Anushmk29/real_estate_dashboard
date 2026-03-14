# CallCoach AI — Setup Instructions

## Prerequisites
- Node.js 16+ installed
- npm or yarn package manager
- Supabase project with required tables

## Step 1: Configure Environment Variables

Create a `.env` file in the project root with your Supabase credentials:

```bash
cp .env.example .env
```

Then edit `.env` and add:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

You can find these in your Supabase project settings under "API".

## Step 2: Install Dependencies

```bash
npm install
```

This will install all required packages including React, TypeScript, Tailwind CSS, Recharts, and Supabase client.

## Step 3: Start Development Server

```bash
npm run dev
```

The application will open automatically at `http://localhost:5173`

## Step 4: Verify Supabase Tables

The dashboard expects two tables in your Supabase database:

### `qualification_evaluations` table
Required columns:
- `id` (UUID, primary key)
- `created_at` (timestamp)
- `caller_name` (text)
- `number` (text)
- `completion_status` (text) — values: `complete`, `partial`, `very_brief`
- `evaluability_note` (text, nullable)
- `stage_evaluation` (jsonb) — JSON with 7 stages
- `seller_intelligence` (jsonb)
- `deal_analysis` (jsonb)
- `crm_checklist` (jsonb)
- `summary` (jsonb)

### `closing_call_evaluations` table
Required columns:
- `id` (UUID, primary key)
- `created_at` (timestamp)
- `caller_name` (text)
- `number` (text)
- `completion_status` (text)
- `evaluability_note` (text, nullable)
- `stage_evaluation` (jsonb) — JSON with 12 stages
- `offer_structure_analysis` (jsonb)
- `negotiation_analysis` (jsonb)
- `deal_outcome` (jsonb)
- `summary` (jsonb)

## Step 5: Build for Production

```bash
npm run build
```

This will create an optimized production build in the `dist/` folder.

## Troubleshooting

### "Cannot find module" errors
Ensure all dependencies are installed:
```bash
npm install
```

### Supabase connection errors
1. Verify your environment variables in `.env`
2. Check that your Supabase project is accessible
3. Confirm the anon key has proper read permissions on the tables

### Port 5173 already in use
The dev server will automatically try the next available port. Check the terminal output for the actual URL.

## Features

✅ **Qualification Calls** — 7-stage evaluation tracking
✅ **Closing Calls** — 12-stage closing analysis
✅ **Reports** — Performance metrics, caller leaderboard, risk analysis
✅ **Apple Design** — Clean, minimal UI with professional styling
✅ **Responsive** — Works on desktop, tablet, and mobile

## Next Steps

1. Add your Supabase credentials to `.env`
2. Populate your Supabase tables with evaluation data
3. Run `npm run dev` and explore the dashboard
4. Customize colors and styling in `tailwind.config.js` if needed

## File Structure

```
callcoach-ai/
├── src/
│   ├── components/         # Reusable UI components
│   ├── pages/              # Page components (Qualification, Closing, Reports)
│   ├── config/             # Supabase configuration
│   ├── lib/                # Utility functions
│   ├── types/              # TypeScript type definitions
│   ├── index.css           # Global styles
│   ├── main.tsx            # React entry point
│   └── App.tsx             # Main app component
├── index.html              # HTML entry point
├── package.json            # Dependencies
├── tsconfig.json           # TypeScript config
├── tailwind.config.js      # Tailwind CSS config
├── vite.config.ts          # Vite build config
└── .env.example            # Environment variables template
```

## Support

For issues with:
- **React/TypeScript**: See React documentation
- **Tailwind CSS**: See Tailwind CSS documentation
- **Supabase**: See Supabase documentation
- **Recharts**: See Recharts documentation

Ensure your `.env` file is correctly configured before debugging issues.
