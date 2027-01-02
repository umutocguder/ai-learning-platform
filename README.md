<!-- Created by 11Hopem -->
# 11Prompts

Type a prompt and see which parts are there: task, context, material, limits, format, example. Fourteen short lessons, six templates and a ten-question quiz explain why each one matters.

- **Live:** https://11prompts.11hopem.com (the old address akademi.11hopem.com still opens)
- **Stack:** HTML and plain JavaScript. No build step; the `public` folder is published as it is.

## Files

- `public/index.html`: the page with all lessons and templates. They are readable without JavaScript.
- `public/checker.js`: the word rules behind the checker, for English and Turkish.
- `public/quiz.js`: questions, answers and reasons. Each question names the lesson that explains it.
- `public/app.js`: checker, progress, quiz and the result picture.
- `public/brand.css`, `public/brand.js`, `tests/brand.test.js`: the shared 11Hopem look. Do not edit them here; the source is `11hopem-software/design/brand`, copied by `scripts/copyBrand.js`.

## Run

```bash
npm test
npm run lint
npm start        # http://localhost:3000
```

## Notes

- No account, no server, no tracking. Prompts are never stored; the browser keeps only the lessons marked as read and the best quiz result.
- The checker sees whether a part is there, not whether it is good. No AI reads the text, and the page says so.
- Lessons leave out model names, window sizes and prices, because those go out of date within months.
- The result picture is a personal record. Do not call it a certificate.

---
<a href="https://11hopem.com"><picture><source media="(prefers-color-scheme: dark)" srcset="public/assets/11hopem-on-dark.svg"><img src="public/assets/11hopem-on-light.svg" alt="Created by 11Hopem" width="194"></picture></a>

Copyright (c) 2026 11Hopem. All rights reserved.
