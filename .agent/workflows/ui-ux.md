---
description: Trigger the ui-ux-pro-max skill to design and build professional UI/UX
---

# UI/UX Pro Max Workflow

This workflow activates the `ui-ux-pro-max` skill to generate a complete, professional UI/UX design system and implementation.

## Steps

1. Read the full skill instructions from the skill file:

```
View file: .agent/skills/ui-ux-pro-max/SKILL.md
```

2. Ask the user for their project requirements if not already provided:
   - **Product type**: SaaS, e-commerce, portfolio, dashboard, landing page, etc.
   - **Style keywords**: minimal, playful, professional, elegant, dark mode, etc.
   - **Industry**: healthcare, fintech, gaming, education, beauty, etc.
   - **Tech stack**: React, Vue, Next.js, or default to `html-tailwind`

3. Follow the `ui-ux-pro-max` skill workflow exactly as documented in SKILL.md:

   **Step A — Generate Design System (REQUIRED):**
   ```bash
   python3 .agent/skills/ui-ux-pro-max/scripts/search.py "<product_type> <industry> <keywords>" --design-system -p "<Project Name>"
   ```

   **Step B — Persist Design System (optional, for multi-page projects):**
   ```bash
   python3 .agent/skills/ui-ux-pro-max/scripts/search.py "<query>" --design-system --persist -p "<Project Name>"
   ```

   **Step C — Supplement with domain searches as needed:**
   ```bash
   python3 .agent/skills/ui-ux-pro-max/scripts/search.py "<keyword>" --domain <domain>
   ```

   **Step D — Get stack-specific guidelines:**
   ```bash
   python3 .agent/skills/ui-ux-pro-max/scripts/search.py "<keyword>" --stack <stack>
   ```

4. Synthesize all results and implement the full UI/UX design following the Pre-Delivery Checklist in SKILL.md.
