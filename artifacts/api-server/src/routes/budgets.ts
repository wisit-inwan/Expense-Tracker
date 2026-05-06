import { Router, type IRouter } from "express";
import { getAuth } from "@clerk/express";
import { eq, and } from "drizzle-orm";
import { db, budgetsTable } from "@workspace/db";
import {
  SetBudgetBody,
  SetBudgetParams,
  DeleteBudgetParams,
  ListBudgetsResponse,
  SetBudgetResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/budgets", async (req, res): Promise<void> => {
  const { userId } = getAuth(req);
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const rows = await db
    .select()
    .from(budgetsTable)
    .where(eq(budgetsTable.userId, userId));

  res.json(ListBudgetsResponse.parse(rows));
});

router.put("/budgets/:category", async (req, res): Promise<void> => {
  const { userId } = getAuth(req);
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const rawCategory = Array.isArray(req.params.category)
    ? req.params.category[0]
    : req.params.category;
  const params = SetBudgetParams.safeParse({ category: rawCategory });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = SetBudgetBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [row] = await db
    .insert(budgetsTable)
    .values({ userId, category: params.data.category, limitAmount: parsed.data.limitAmount })
    .onConflictDoUpdate({
      target: [budgetsTable.userId, budgetsTable.category],
      set: { limitAmount: parsed.data.limitAmount, updatedAt: new Date() },
    })
    .returning();

  res.json(SetBudgetResponse.parse(row));
});

router.delete("/budgets/:category", async (req, res): Promise<void> => {
  const { userId } = getAuth(req);
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const rawCategory = Array.isArray(req.params.category)
    ? req.params.category[0]
    : req.params.category;
  const params = DeleteBudgetParams.safeParse({ category: rawCategory });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  await db
    .delete(budgetsTable)
    .where(
      and(
        eq(budgetsTable.userId, userId),
        eq(budgetsTable.category, params.data.category),
      ),
    );

  res.sendStatus(204);
});

export default router;
