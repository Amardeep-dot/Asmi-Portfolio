export async function readPortfolio(db) {
  const row = await db.prepare('SELECT content FROM portfolio_content WHERE id = 1').first();
  return row ? JSON.parse(row.content) : null;
}
export async function writePortfolio(db, content) {
  await db
    .prepare(
      'INSERT INTO portfolio_content (id, content, updated_at) VALUES (1, ?, ?) ON CONFLICT(id) DO UPDATE SET content = excluded.content, updated_at = excluded.updated_at',
    )
    .bind(JSON.stringify(content), new Date().toISOString())
    .run();
}
