# 2026-09-21: French content translation and language-landing fix

**Status:** Done
**Source:** `specs/specs/029-independent-deployment/someimprovements.md` #13

## Summary

Two related French-localization bugs, reported as one item:

1. App chrome (menus, buttons, labels) was translated to French, but the actual
   learning content underneath it — subject/skill/activity names, syllabus
   status badges, grade-by-grade "what your child will learn" descriptions —
   stayed hardcoded in English regardless of the selected language.
2. The language flag and the page's actual locale could disagree. Most
   noticeably: opening a bare link with no language in the URL always landed
   on English, ignoring a previously chosen French preference.

## Fix

- Added `apps/web/src/i18n/contentStrings.ts` and
  `skillsFrameworkSkills.fr.ts` (~1200 strings) covering subjects,
  competencies, areas, domains, exercise labels, syllabus status, and tier
  labels.
- Wired `resolveContent()` through every render site that previously
  hardcoded an English `.label`.
- Fixed `App.tsx`'s bare-path redirect to honor the stored language
  preference instead of always redirecting to `/en/`.
- Blog/docs content intentionally stays English-only (per
  027-seo-optimization's `research.md` Decision 4) — out of scope here.

## Write-up

Covered in `blog/2026-09-21-the-rest-of-french.md`.
