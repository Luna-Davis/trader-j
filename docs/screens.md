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
- The log-trade modal is rendered from the top bar button via the shared UI store.
- The date-range picker popover hangs off the top bar's date-range control.
- The workspace switcher popover hangs off the sidebar's workspace button.
