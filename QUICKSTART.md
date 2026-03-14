# Quick Start — CallCoach AI

## 🔥 30-Second Setup

```bash
# 1. Open .env and add your Supabase credentials:
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here

# 2. Start the dev server:
npm run dev

# 3. Open http://localhost:5173 in your browser
```

That's it! 🎉

## 📚 Three Pages

1. **Qualification Calls** — Evaluate 7-stage qualification process
2. **Closing Calls** — Analyze 12-stage closing performance
3. **Reports** — View trends, leaderboards, risk analysis

## 🎨 What to Know

- **Colors indicate performance**: Green (good), Amber (medium), Red (needs work)
- **Scores are out of 10** with automatic color coding
- **All data is read from Supabase** — two tables
- **Mobile responsive** — works on all devices
- **Apple design** — clean, minimal, professional

## ⚙️ Customization

### Change Colors
Edit `tailwind.config.js` in the `colors` section:
```js
'apple-blue': '#0071E3',    // Change this
'apple-green': '#34C759',   // Or this
// etc...
```

### Add New Pages
Create a new file in `src/pages/MyPage.tsx` and add to router in `src/App.tsx`

### Modify Components
All components are in `src/components/` — easy to customize

## 🚨 If Something Doesn't Work

1. **Check .env file** — Make sure credentials are filled in
2. **Check Supabase tables** — Tables must exist and match the schema
3. **Run `npm install`** — Make sure all dependencies are installed
4. **Check browser console** — Look for error messages
5. **Review SETUP.md** — Detailed troubleshooting guide

## 📊 Expected Supabase Table Structure

```
qualification_evaluations
├── id, created_at, caller_name, number
├── completion_status: 'complete' | 'partial' | 'very_brief'
├── stage_evaluation: { openning_authority_frame, motivation_discovery, ... }
├── seller_intelligence: { urgency_level, motivation_score, ... }
├── deal_analysis: { deal_probability, risk_factors, ... }
├── crm_checklist: { rapport_built, motive_understood, ... }
└── summary: { script_adherence_score, recommended_next_action, ... }

closing_call_evaluations
├── id, created_at, caller_name, number
├── completion_status: 'complete' | 'partial' | 'very_brief'
├── stage_evaluation: { reopen_rapport, motivation_recap, ... }
├── offer_structure_analysis: { min_cash, max_cash, ... }
├── negotiation_analysis: { seller_floor_identified, ... }
├── deal_outcome: { outcome, contract_signed_on_call, ... }
└── summary: { closing_execution_score, coaching_feedback, ... }
```

## 🎯 Default Behavior

When you run `npm run dev`:
1. App opens at `http://localhost:5173`
2. Redirects to `/qualification` page (first call list)
3. Click any row to see detailed evaluation
4. Use top nav to switch between pages
5. Charts and stats auto-update from Supabase

## 📦 Build for Production

```bash
npm run build    # Creates optimized dist/ folder
npm run preview  # Test the build locally
```

## 💡 Pro Tips

- **Filters aren't implemented yet** — You can add them easily
- **Export feature isn't here** — Could be added to Reports page
- **Real-time updates aren't enabled** — Could use Supabase subscriptions
- **More charts welcome** — Just add to Reports page with Recharts

## 🔗 Useful Links

- [React Docs](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Supabase Docs](https://supabase.com/docs)
- [Recharts](https://recharts.org)

## 📞 Questions?

All source code is well-commented and typed. Most questions can be answered by:
1. Reading the component JSDoc comments
2. Checking SETUP.md for detailed info
3. Reviewing PROJECT_SUMMARY.md for architecture
4. Looking at the type definitions in `src/types/index.ts`

Happy building! 🚀
