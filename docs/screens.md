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
  and content change. Below the `lg` breakpoint the sidebar becomes an off-canvas
  drawer with a backdrop and the top bar collapses its search/date controls into
  a mobile row. Content grids stack to a single column on small screens.
- **Workspaces scope data.** The selected workspace (sidebar switcher or
  Workspaces screen) filters trades in Overview, Trade journal, Analytics and
  Calendar, and scopes the accounts shown/added on the Workspaces screen.
  Workspaces, accounts and the selection survive restarts (localStorage).
- The log-trade modal is rendered from the top bar button via the shared UI
  store; saving a trade persists it to SQLite in the active workspace and
  updates Overview, Trade journal, Analytics and Calendar.
- **Trade journal actions:** rows can be edited (reopens the modal in edit mode,
  backed by `update_trade`) or deleted (confirmation, backed by
  `delete_trade`). The toolbar filters by status/side/setup/account, toggles
  column visibility, exports the filtered rows to CSV, and paginates the table.
- The date-range picker popover hangs off the top bar's date-range control; it
  is a **systemwide filter** (`ui.range`) applied to Overview, Trade journal
  and Analytics. Overview quick chips (1W / 1M / 3M / All) drive the same range.
  All defaults are derived from the local current date.
- The workspace switcher popover hangs off the sidebar's workspace button;
  selection changes the data scope in place, while "Manage workspaces" and
  "Create workspace" open the Workspaces screen.
- **Profile setup** (first load): username + trader type; saved as the profile.
- **Settings**: Profile (incl. systemwide base currency + timezone), Appearance
  (systemwide accent colour). Notifications and broker Integrations were removed
  for now (standalone app; broker linking not available yet) and will return with
  their own update/persistence work. Settings persist across restarts.
- **Help center**: working search, category filters, expandable articles, and
  prefilled GitHub issues: Contact support files a bug report, while feedback
  files a feature request in the project repository.
