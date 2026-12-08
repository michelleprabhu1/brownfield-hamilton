# AI Agent Prompt: Set Up SAP Commerce Cloud Locally

Source: [Installing a Local Instance – SAP Commerce Cloud, Public Cloud edition](https://help.sap.com/docs/SAP_COMMERCE_CLOUD_PUBLIC_CLOUD/8be4e0379b294fbabf36d26e7ca4169d/8c05883f86691014a139ef08f6f77404.html)

Paste the block below into an AI coding agent (e.g. Claude Code) running inside the target project's repo root. Fill in the bracketed values first.

---

```
You are setting up a local development instance of SAP Commerce Cloud
(Public Cloud edition) for this project. Work through the steps below in
order, verifying each one before moving to the next. Stop and report back
if any step fails rather than guessing at a fix.

CONTEXT
- Project root: [PATH_TO_REPO]
- SAP Commerce Cloud package/version: [e.g. 2211, 2205]
- Target JDK: [e.g. JDK 17 — confirm against the version's System
  Requirements page, since this changes per release]
- Install method: [installer recipe | manual]
- Recipe name (if using installer recipes): [e.g. b2c_acc_plus]

STEP 1 — Verify prerequisites
- Confirm the correct JDK is installed and JAVA_HOME points to it
  (`java -version`, `echo $JAVA_HOME`).
- Confirm Ant is installed and on PATH (`ant -version`) if the platform
  build doesn't ship its own.
- Confirm enough free disk space and memory for a local instance (SAP
  Commerce plus an embedded/relational DB such as HSQLDB for local use).
- Confirm you have a valid SAP Commerce Cloud license (temporary 30-day,
  extendable to 90 days, or a permanent commercial license) — the server
  will not start without one.

STEP 2 — Obtain and extract the platform
- Download the SAP Commerce Cloud package (zip) for the target version
  from the SAP Software Center / provided source.
- Extract it into [PATH_TO_REPO], producing a `hybris/` (or equivalent)
  home directory containing `bin/`, `installer/`, `config/`, etc.

STEP 3 — Install
Choose ONE of the two paths below.

  Path A — Installer recipe (fastest, pre-configured):
  - `cd <HYBRIS_HOME>/installer`
  - List available recipes and pick one matching the project's storefront
    needs (e.g. b2c_acc, b2b_acc_plus).
  - Run: `./install.sh -r <recipe_name> initialize` (or the Windows
    equivalent `install.bat`), which extracts extensions, writes
    `localextensions.xml`, and configures `local.properties` for you.

  Path B — Manual installation:
  - Copy the sample `local.properties` from `config/` into
    `<HYBRIS_HOME>/hybris/config/local.properties` and set project-specific
    values (DB connection, admin credentials, etc.). Do not commit real
    credentials.
  - Edit `<HYBRIS_HOME>/hybris/config/localextensions.xml` to list every
    extension the project needs (custom extensions go under
    `hybris/bin/custom` first).
  - From `<HYBRIS_HOME>/hybris/bin/platform`, run: `ant clean all` to
    build the platform with the configured extensions.

STEP 4 — Initialize the system
- Start the server: `./hybrisserver.sh start` (or `.bat` on Windows) from
  `hybris/bin/platform`.
- Once running, open the HAC (Hybris Administration Console) at
  `https://localhost:9002/hac`, go to Platform > Update, select
  "Create essential data" and any needed localizations, and trigger
  Update/Initialize. Alternatively run `ant initialize` from the platform
  directory for a scripted equivalent.
- This step can take a long time (up to ~30+ minutes with full sample
  data) — do not assume failure just because it's slow; monitor the
  console log for real errors.

STEP 5 — Verify
- Confirm HAC is reachable: `https://localhost:9002/hac`.
- Confirm Backoffice is reachable: `https://localhost:9002/backoffice`.
- Confirm the storefront responds, e.g.
  `https://localhost:9002/<storefront-extension>/?site=<site-id>`.
- Report the final status: which install path was used, which recipe (if
  any), any warnings/errors seen in the server log, and the URLs
  confirmed working.

RULES
- Never commit license keys, DB passwords, or other secrets found in
  local.properties.
- If a step's exact command differs for the installed version, check the
  version-specific SAP Help Portal page before improvising.
- If the license is missing or expired, stop and tell me — do not attempt
  to bypass license enforcement.
```

---

Notes for you (not part of the pasted prompt): the linked SAP Help page is a JavaScript-rendered SPA that couldn't be scraped directly, so the steps above were reconstructed from SAP's public documentation on installer recipes, manual installation, initialization, and system requirements for this same product line. Confirm exact commands and JDK version against the specific release you're installing before running this, since SAP changes these between versions (e.g. JDK 17 for 2205, later releases moved to JDK 21).
