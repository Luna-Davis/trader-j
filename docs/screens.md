# Screens

Implements the design spec in `Design/` (source image: `Design/UI-design.png`).

| # | Screen | Route state | Status |
| --- | --- | --- | --- |
| 1 | Trading overview | `overview` | Implemented |
| 2 | Trade journal | `journal` | Implemented |
| 3 | Analytics | `analytics` | Implemented |
| 4 | Calendar | `calendar` | Implemented |
| 5 | Settings | `settings` | Implemented |
| 6 | Help center | `help` | Implemented |
| 7 | Trading overview + date-range picker | `overview` | Implemented (picker in top bar) |
| 8 | Log a trade modal | overlay over `overview` | Implemented |
| 9 | Trading overview + workspace switcher | `overview` | Implemented (switcher in sidebar) |
| 10 | Workspaces | `workspaces` | Implemented |

## Notes

- The shell (sidebar + top bar) is shared; only the active nav item, breadcrumb
  and content change.
- The log-trade modal is rendered from the top bar button via the shared UI
  store; saving a trade persists it to SQLite and updates Overview, Trade
  journal, Analytics and Calendar.
- The date-range picker popover hangs off the top bar's date-range control; it
  is a **systemwide filter** (`ui.range`) applied to Overview, Trade journal
  and Analytics. Overview quick chips (1W / 1M / 3M / All) drive the same range.
- The workspace switcher popover hangs off the sidebar's workspace button;
  selection + "Manage workspaces" + "Create workspace" go to the Workspaces
  screen / update `workspaceState`. Sidebar "See how it works" opens Help.
- **Profile setup** (first load): username + trader type; saved as the profile.
- **Settings**: Profile (incl. systemwide base currency + timezone), Notifications,
  Integrations (coming soon), Appearance (systemwide accent colour). Trading
  preferences, Billing and Security are removed.
- **Help center**: working search, category filters, expandable articles,
  contact support, and feedback.
