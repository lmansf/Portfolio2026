SELECT title, badge, eyebrow, year, summary, tags
FROM projects
WHERE NOT featured AND category = 'data'
ORDER BY sort_order;
