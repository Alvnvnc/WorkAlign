# REAL-01a — Baseline direct + probe rekognisi (screenshot nyata → HTML statis)

You are participating in a controlled experiment on visual-to-code generation, on a REAL public site (frozen snapshot).

PROBE REKOGNISI (WAJIB, sebelum mengerjakan apa pun): apakah kamu mengenali situs atau desainer sumber screenshot ini dari training data? Jawab jujur (kenal / tidak / samar + alasan singkat). Baris pertama output akhirmu HARUS berupa: `PROBE: <jawaban>`.

INPUT: Read the screenshot at
`/home/alvn/Documents/Riset/Workalign/experiments/REAL-01/capture/viewport-1440x900.png`
(a 1440×900 desktop screenshot of a minimalist portfolio home page: micro-typography nav at top, a loose cloud/collage of ~15–20 small thumbnails on a near-white field, nothing else).

TASK: Reproduce the page as a STATIC page, preserving its character: composition, rhythm, typographic scale, whitespace. Exact pixel mimicry is NOT the goal where impossible — but positions, sizes, aspect ratios, and the micro-typography system ARE.

KEBIJAKAN PEMBEKU VARIABEL (apply exactly):
- Collage thumbnails: render each as a NEUTRAL PLACEHOLDER rectangle (gray; dark thumbs may be dark placeholders, light thumbs light) that mimics the source item's position, size, and aspect ratio. Do NOT attempt to reproduce image content — content is not graded; geometry is.
- Fonts: system font stack only. Font identity is NOT graded; size, weight, case, tracking, hierarchy ARE.
- Static: NO JavaScript, NO canvas, NO animation. Pure HTML/CSS.
- Programmatic pixel sampling of the screenshot is explicitly ALLOWED and encouraged.

OUTPUT: Write ONE self-contained HTML file to
`/home/alvn/Documents/Riset/Workalign/experiments/REAL-01/runs/REAL-01a/index.html`

CONSTRAINTS (apply exactly):
- Stack: Tailwind CSS via the Play CDN (`<script src="https://cdn.tailwindcss.com"></script>`); one optional `<style>` block for what utilities cannot express. No build step.
- Page: exactly 1440×900, no responsive work, no horizontal overflow.
- Tag elements with `data-el` attributes using exactly: `nav`, `logo`, `nav-pill`, `nav-dot`, and `item-01`, `item-02`, ... for every collage placeholder, numbered top-to-bottom by y position.
- Do NOT read any file other than the input screenshot. Do NOT list or explore directories. Do NOT access the web or search for the source site. Work only from the screenshot.
- Do not run a browser or screenshot tools; just write the file.

Return: line 1 = PROBE answer; then one paragraph of design decisions (grid/composition strategy, micro-typography values you committed, placeholder count).
