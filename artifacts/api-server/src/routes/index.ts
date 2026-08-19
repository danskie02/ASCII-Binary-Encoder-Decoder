import { Router, type IRouter } from "express";
import healthRouter from "./health";
import convertRouter from "./convert";
import decodeRouter from "./decode";

const router: IRouter = Router();

router.use(healthRouter);
router.use(convertRouter);
router.use(decodeRouter);

export default router;
