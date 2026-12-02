# VBA modules of the religion-department schedule workbook

Import into the workbook (VBE: File > Import File). Remove the old `Weekly_Schedule1` module first.

| File | What it is |
|---|---|
| `Weekly_Schedule1.bas` | Main macro `Weekly_Schedule` (approved base: commit 1b989c7 + hooks that hand the data to the extras). |
| `Weekly_Extras.bas` | History, week-to-week changes, room conflicts, per-teacher pages, Excel dashboard, writes `Religion_Dashboard.html`. Called with `Application.Run "Extras_Run"`. |
| `Dashboard_Html.bas` | The HTML page as VBA string chunks (generated). |

Sources live in `src/` (`Weekly_Extras.template.bas` with `{{AR:arabic}}` placeholders, `dashboard.template.html`).
Rebuild with `python3 -I vba/tools/build.py`. Generated files are pure ASCII (Arabic is built from character codes)
because the user's PC is English-language.

`tools/vbi/` is a small VBA interpreter + mocked Excel objects used to run these modules on the real exports
before delivering (no Excel available in the cloud sandbox).
