# AGENTS.md — SIMPRES FMIPA Project Rules

## 1. Project Overview

SIMPRES FMIPA is a React + Vite + Tailwind CSS application developed locally and deployed to Vercel. Supabase provides the database, auth, storage, and edge functions.

### Development Environment

- Run the app locally with `npm run dev` on `$PORT` (default 8443). The server is not always running; do not assume it is.
- `api/` holds Vercel Functions that proxy to Supabase edge functions. In local dev, `server/studentLoginProxy.ts` serves `/api/student-login` and `/api/staff-login` (not `/api/competition-otp`).
- Deploy with the Vercel CLI (`npx vercel@latest deploy --prod`). The GitHub repo is not connected to Vercel, so a push does not deploy.
- Supabase migrations (`supabase/migrations/`) and edge functions (`supabase/functions/`) are deployed separately from Vercel.

### Canonical Project Structure

Start with the relevant files below. Only inspect other files when required by imports, missing documentation, or contradictions in the project.

- `src/main.tsx` — React entrypoint.
- `src/App.tsx` — Primary application component.
- `src/index.css` — Global CSS and Tailwind CSS v4 entrypoint.
- `index.html` — Vite HTML shell.
- `package.json` — Dependencies and scripts.
- `vite.config.ts` — Vite, React, Tailwind CSS, and the local dev login proxy.
- `src/routes/AppRoutes.tsx` — Routes and role guards.
- `src/context/AppContext.tsx` — Auth state and Supabase data actions.
- `supabase/` — Migrations, edge functions, and backend docs.
- `.mise.toml` — Toolchain versions.

### Technology Stack

- React 19
- React DOM 19
- Vite 8
- TypeScript 5.7
- Tailwind CSS v4
- `@tailwindcss/vite`
- `oxfmt`

Follow the existing project architecture and use the installed dependencies.

## 2. Browser and DOM Inspection Rules

### Default Behavior: No Browser Inspection

- DO NOT open Chrome, launch a browser, inspect the DOM, or perform browser automation by default.
- DO NOT use Playwright, Puppeteer, Selenium, DevTools, browser subagents, or browser testing unless explicitly requested by the user.
- DO NOT take browser screenshots, record browser videos, or perform visual verification automatically.
- DO NOT launch a browser merely to confirm that a code change works.
- DO NOT automatically inspect page elements, DOM trees, computed styles, browser console output, or network requests.
- DO NOT start additional browser sessions or testing processes for routine coding tasks.

### Code-First Workflow

- Inspect relevant source code directly.
- Understand the existing implementation before changing it.
- Prefer static code review and lightweight code-based verification.
- Do not perform unnecessary UI testing after simple changes.
- If browser inspection would be helpful but has not been requested, continue with code-based analysis whenever possible.
- If browser interaction is genuinely necessary to complete the task, ask the user for permission before proceeding.

### Explicit User Authorization

When the user explicitly requests browser inspection, DOM analysis, Chrome usage, screenshots, visual verification, or browser testing:

- Browser and DOM inspection are permitted for that request.
- Perform only the actions relevant to the user's request.
- Do not expand the inspection into unrelated testing or debugging.
- After completing the requested task, return to the default restriction.

**Default rule: Never inspect the DOM or use a browser unless the user explicitly authorizes it.**

## 3. Minimal and Safe Code Changes

- Read only the files relevant to the requested task.
- Follow existing React, TypeScript, and Tailwind CSS v4 patterns.
- Reuse existing components, utilities, and dependencies whenever possible.
- Make targeted changes instead of replacing entire files unnecessarily.
- Do not refactor unrelated code or modify unrelated files.
- Do not change existing functionality unless required by the request.
- Do not introduce new libraries, install dependencies, or change project configuration unless necessary.
- Do not modify working features simply to improve code style.
- Preserve existing application behavior and established architectural patterns.
- If a requirement is ambiguous and a wrong assumption could cause significant changes, ask a concise clarifying question.

## 3.1 Context-Aware Implementation and Feature Isolation

### Understand Before Implementing

- Before implementing any feature, first understand the exact page, component, and functionality mentioned in the user's request.
- Identify the relevant source files, existing components, data structures, types, and business rules before making changes.
- Read the existing implementation of the specific feature before writing or modifying code.
- Do not make assumptions based solely on component names, similar pages, or previously implemented features.
- If the requested feature already exists, inspect its current implementation and extend or fix it instead of creating a duplicate.
- If the request refers to an existing page, use that page's current implementation as the primary source of truth.

### Strict Feature and Page Isolation

- Every page and feature may have different categories, filters, statuses, form options, validation rules, and business logic.
- NEVER reuse business logic, filter options, category lists, status values, or form options from another page without verifying that they are valid for the current feature.
- Similar page names do not mean their business rules are identical.
- Reuse shared UI components when appropriate, but keep page-specific data, configuration, and business rules separate.
- Do not modify another page or feature just because it uses similar components.
- Before reusing an existing component, inspect whether its props, data, and behavior match the requirements of the current page.

### Source of Truth and Requirement Matching

- Treat the user's explicit requirements and the existing implementation of the target feature as the primary references.
- Preserve the target feature's established business rules unless the user explicitly requests a change.
- If the user specifies a list of options, use exactly those options. Do not add options from other pages or invent additional categories.
- Do not assume that options available in one module are valid in another module.
- When requirements conflict with existing code, identify the conflict and make the smallest appropriate change to satisfy the user's request.
- If the correct behavior cannot be determined from the request or existing code, ask a concise clarifying question instead of guessing.

### Example: Page-Specific Filters

When implementing a filter for the "Pengajuan Lomba" page:

- First inspect the filter and data logic belonging to "Pengajuan Lomba".
- If the requirement specifies only "Akademik" and "Non Akademik", display only those two category options.
- Do not copy additional categories from "Pengajuan Prestasi" or other pages.
- Do not reuse another page's filter configuration just because its UI looks similar.
- Ensure the filter logic actually filters the data displayed on "Pengajuan Lomba".
- Verify that changing this filter does not unintentionally change the behavior of other pages.

This example illustrates a general rule and must not be interpreted as a request to modify the application unless the user explicitly asks.

### Pre-Implementation Checklist

Before changing code, internally confirm:

1. Which exact page or feature did the user request?
2. Which files and components actually implement that feature?
3. What options, data, and business rules belong specifically to that feature?
4. Is there a similar feature elsewhere that could cause accidental reuse of the wrong logic?
5. What is the smallest change that satisfies the request without breaking existing behavior?

### Post-Implementation Checklist

After making changes, review the modified code and confirm:

1. The implementation matches the user's stated requirements.
2. Only the intended page or feature was changed.
3. No unrelated categories, options, or business rules were introduced.
4. Existing functionality and other pages remain untouched unless explicitly requested.
5. The filter, form, or interaction uses the correct data and logic for its target page.

Perform these checks through source code review by default. Do not open Chrome or inspect the DOM unless explicitly authorized by the user.

## 4. Code Quality

- Ensure JSX tags are properly closed and braces are balanced.
- Follow existing naming conventions and component structures.
- Export components using the appropriate export pattern already established in the project.
- Use double quotes for strings containing apostrophes, or escape apostrophes in single-quoted strings.
- Keep components readable, maintainable, and consistent with the existing codebase.
- Avoid unnecessary abstractions, duplicated logic, and overly complicated implementations.
- Do not rewrite working code without a clear reason.
- Keep global CSS changes in `src/index.css` when appropriate.
- Preserve the existing Tailwind CSS v4 setup.
- Do not introduce a Tailwind configuration or PostCSS configuration unless the project genuinely requires it.

## 5. UI and Styling Guidelines

When implementing or modifying UI:

- Maintain consistency with the existing application's design system.
- Prioritize clear visual hierarchy, usability, spacing, typography, and accessibility.
- Prefer existing design tokens and reusable components.
- Avoid unnecessary gradients, excessive shadows, excessive rounded corners, and decorative elements without a clear purpose.
- Do not redesign unrelated sections when the user requests a specific UI change.
- Keep responsive behavior in mind when modifying layouts.
- Do not claim that a UI looks correct in the browser unless visual verification was actually performed.

## 6. Testing and Verification

### Default Verification

- Review the modified code for obvious errors.
- Run only the smallest, fastest, relevant verification command when it provides meaningful value.
- Prefer targeted checks over full test suites.
- Do not run browser-based tests unless explicitly requested.
- Do not run a complete test suite for trivial changes when code review is sufficient.
- Do not repeatedly run builds, tests, or commands without a clear reason.
- Do not repeatedly retry failed commands caused by unrelated environment issues.
- Do not automatically fix unrelated errors or warnings.

### Accuracy

- Never claim that a build, test, or command succeeded unless it was actually executed and succeeded.
- If verification was skipped, do not imply that the change was tested.
- Briefly mention important limitations when verification could not be completed.

## 7. Development Server Rules

- If a Vite dev server is already running, reuse it instead of starting another one.
- Do not start a dev server unless the user asks for it or browser testing is authorized.
- Do not terminate or restart the user's server unless explicitly requested.
- Do not launch background processes solely for unnecessary verification.

## 8. Browser Media and Scratchpad Cleanup

If browser automation or browser screenshots/recordings are used with explicit authorization, clean up temporary artifacts created by that browser workflow before finishing, when the relevant locations are accessible and cleanup is safe.

Potential temporary locations include:

- `brain/<conversation-id>` — temporary `.png`, `.jpg`, `.webp` files and `scratchpad_*.md` files.
- The `browser/` subfolder inside the relevant conversation directory.
- `C:\Users\Arya\.gemini\antigravity-ide\browser_recordings` — temporary browser recordings and media.

### Cleanup Restrictions

- Only delete temporary files and artifacts that are safe to remove.
- Do not delete user-created assets or files still required by the project.
- Never delete `transcript.jsonl` or `transcript_full.jsonl`.
- Do not delete unrelated files or directories.
- If the relevant location is inaccessible or ownership of a file is unclear, leave it untouched.
- Do not perform unnecessary filesystem scans just to locate cleanup targets when no browser artifacts were created.

## 9. Efficient Agent Workflow

For each task, follow this sequence:

1. Understand the user's request.
2. Identify and inspect only the relevant source files.
3. Make the smallest appropriate implementation changes.
4. Review the modified code for obvious mistakes.
5. Perform lightweight verification only when useful.
6. Report the completed work concisely.

Avoid:

- Repeatedly reading the same files.
- Scanning the entire repository without a reason.
- Unnecessary agent delegation.
- Repeated planning for straightforward tasks.
- Excessive progress updates.
- Unrequested browser inspections.
- Unnecessary refactoring or additional features.
- Repeated testing without new evidence or a specific reason.

## 10. Final Response

After completing a task:

- Summarize the changes briefly.
- Mention the relevant files modified.
- Mention verification only if it was actually performed.
- Clearly disclose any important unresolved issue.
- Do not produce lengthy reports for simple changes.
- Do not claim completion of work that was not performed.

## 11. Priority Rules

The primary objectives are:

1. Complete the user's requested task correctly.
2. Preserve existing functionality and project structure.
3. Avoid unnecessary browser and DOM inspection.
4. Avoid unrelated changes and excessive testing.
5. Keep implementation and verification efficient.
6. Communicate results clearly and honestly.

**Final principle: Read the relevant code, implement the requested change, review it, perform minimal useful verification, and finish. Browser and DOM inspection remain disabled by default and are allowed only when explicitly authorized by the user.**