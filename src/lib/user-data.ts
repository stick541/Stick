import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql } from "@/lib/db";

const MAX = 1_500_000;

export const loadUserData = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const rows = await sql<{ payload: string }>`select payload from user_data where user_id = ${context.userId}`;
    return rows[0]?.payload ?? null;
  });

export const saveUserData = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((payload: string) => {
    if (typeof payload !== "string" || payload.length > MAX) throw new Error("Data is too large to save.");
    JSON.parse(payload);
    return payload;
  })
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await sql`
      insert into user_data (user_id, payload, updated_at)
      values (${context.userId}, ${data}, now())
      on conflict (user_id) do update set payload = excluded.payload, updated_at = now()
    `;
    return { ok: true as const };
  });
