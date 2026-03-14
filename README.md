# CallCoach AI — Sales Call Evaluation Dashboard

A React + TypeScript dashboard for evaluating sales calls through AI-powered analysis. Built with Supabase, Tailwind CSS, and Recharts.

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your Supabase credentials:

```bash
cp .env.example .env
```

Then edit `.env`:
```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. Start Development Server
```bash
npm run dev
```

The app will open at `http://localhost:5173`

## Build for Production
```bash
npm run build
```

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Navigation.tsx
│   ├── Badge.tsx
│   ├── ScoreBar.tsx
│   ├── StatCard.tsx
│   ├── QualificationDetail.tsx
│   └── ClosingDetail.tsx
├── pages/              # Page components
│   ├── QualificationPage.tsx
│   ├── ClosingPage.tsx
│   └── ReportsPage.tsx
├── config/             # Configuration
│   └── supabase.ts
├── lib/                # Utilities
│   └── utils.ts
├── types/              # TypeScript types
│   └── index.ts
└── App.tsx            # Main app component
```

## Features

### 📋 Qualification Calls
- View all qualification evaluations
- 7-stage performance breakdown
- Seller intelligence insights
- CRM completion checklist
- Deal analysis and risk factors
- Recommended next actions

### 🎯 Closing Calls
- Closing execution scores
- 12-stage performance metrics
- Offer structure analysis
- Negotiation quality assessment
- Deal outcome tracking
- Coaching feedback

### 📊 Reports & Coaching
- Performance trends over time
- Caller leaderboard
- Recommended action distribution
- Most missed stages
- Common risk factors
- Coaching recommendations

## Design System

The dashboard uses Apple-inspired design principles:

- **Colors**: Clean white backgrounds (#FFFFFF), subtle surface cards (#F5F5F7)
- **Typography**: DM Sans font with precise hierarchy
- **Spacing**: Generous whitespace for clarity
- **Components**: 12px border radius for cards, 8px for buttons
- **Status Colors**: Green (#34C759) for pass, Amber (#FF9500) for partial, Red (#FF3B30) for fail

## Database Schema

The dashboard reads from two Supabase tables:

### qualification_evaluations
- Stage evaluations (7 stages, each with score, status, observations)
- Seller intelligence (motivation, urgency, price expectations)
- Deal analysis (probability, risk factors, recommended closing frame)
- CRM checklist (7 items with completion score)
- Summary (script adherence, recommended next action, rationale)

### closing_call_evaluations
- Stage evaluations (12 closing stages)
- Offer structure analysis (cash range, financing options)
- Negotiation analysis (leverage, control, capitulation)
- Deal outcome (final outcome, contracts signed, CRM recommendation)
- Summary (execution score, strengths, weaknesses, coaching feedback)

## Tech Stack

- **Frontend**: React 18 + TypeScript
- **Styling**: Tailwind CSS
- **Routing**: React Router DOM
- **Data**: Supabase JS Client
- **Charts**: Recharts
- **Build**: Vite

## Environment Variables

| Variable | Description |
|----------|-------------|
| `VITE_SUPABASE_URL` | Your Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase anonymous key |

## Score Interpretation

All scores are out of 10:
- **8-10**: Green (Strong performance)
- **5-7**: Amber (Average performance)
- **0-4**: Red (Needs improvement)

## Contributing

This dashboard is built to be extended. Key areas for customization:

1. **Add new metrics**: Extend types in `src/types/index.ts`
2. **Create custom reports**: Add pages to `src/pages/`
3. **Customize styles**: Edit `tailwind.config.js`
4. **Add visualizations**: Use Recharts components in reports

## Support

For issues or questions, refer to the Supabase documentation and ensure your environment variables are correctly configured.
