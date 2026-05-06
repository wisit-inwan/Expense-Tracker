import { Router, type IRouter } from "express";
import healthRouter from "./health";
import transactionsRouter from "./transactions";
import customCategoriesRouter from "./custom-categories";
import budgetsRouter from "./budgets";

const router: IRouter = Router();

router.use(healthRouter);
router.use(transactionsRouter);
router.use(customCategoriesRouter);
router.use(budgetsRouter);

export default router;
