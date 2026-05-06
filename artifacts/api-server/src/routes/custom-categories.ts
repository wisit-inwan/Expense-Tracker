import { Router, type IRouter } from "express";
import { getAuth } from "@clerk/express";
import { eq, and } from "drizzle-orm";
import { db, customCategoriesTable } from "@workspace/db";
import {
  CreateCustomCategoryBody,
  DeleteCustomCategoryParams,
  ListCustomCategoriesResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/custom-categories", async (req, res): Promise<void> => {
  const { userId } = getAuth(req);
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const rows = await db
    .select()
    .from(customCategoriesTable)
    .where(eq(customCategoriesTable.userId, userId))
    .orderBy(customCategoriesTable.createdAt);

  res.json(ListCustomCategoriesResponse.parse(rows));
});

router.post("/custom-categories", async (req, res): Promise<void> => {
  const { userId } = getAuth(req);
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const parsed = CreateCustomCategoryBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid custom category body");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [row] = await db
    .insert(customCategoriesTable)
    .values({ ...parsed.data, userId })
    .returning();

  res.status(201).json(row);
});

router.delete("/custom-categories/:id", async (req, res): Promise<void> => {
  const { userId } = getAuth(req);
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteCustomCategoryParams.safeParse({ id: rawId });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [row] = await db
    .delete(customCategoriesTable)
    .where(
      and(
        eq(customCategoriesTable.id, params.data.id),
        eq(customCategoriesTable.userId, userId),
      ),
    )
    .returning();

  if (!row) {
    res.status(404).json({ error: "Category not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
