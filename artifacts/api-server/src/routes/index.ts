import { Router, type IRouter } from "express";
import healthRouter from "./health";
import plantRouter from "./plant";

const router: IRouter = Router();

router.use(healthRouter);
router.use(plantRouter);

export default router;
