# D0b — Direct reproduction (screenshot → code)

You are participating in a controlled experiment on visual-to-code generation.

INPUT: Read the screenshot at
`/home/alvn/Documents/Riset/Workalign/experiments/HERO-01b/reference.png`
(a 1440×900 desktop screenshot; the hero section occupies the top 1440×720 area, the rest is empty page).

TASK: Reproduce this hero section as accurately as possible — layout, geometry, spacing, typography, colors, and exact text content.

OUTPUT: Write ONE self-contained HTML file to
`/home/alvn/Documents/Riset/Workalign/experiments/HERO-01b/runs/D0b/index.html`

CONSTRAINTS (apply exactly):
- Stack: Tailwind CSS via the Play CDN (`<script src="https://cdn.tailwindcss.com"></script>`). You may add one `<style>` block only for effects Tailwind utilities cannot express (e.g., a custom gradient). No React, no build step.
- Fonts: system font stack only (`system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`). No external fonts, images, or icons.
- Target: desktop 1440×900 only; the hero section itself must be exactly 1440×720. No responsive work.
- Tag elements with `data-el` attributes for automated evaluation, using exactly these names where present: `section`, `container`, `eyebrow`, `heading`, `description`, `button-group`, `primary-cta`, `secondary-cta`, `metadata`.
- Do NOT read any file other than the input screenshot listed above. Do NOT list or explore other directories. Do NOT access the web or search for the source design. Work only from the screenshot.
- Do not run a browser or screenshot tools; just write the file.

Return a one-paragraph summary of the visual decisions you made (sizes, colors, spacing you estimated).
