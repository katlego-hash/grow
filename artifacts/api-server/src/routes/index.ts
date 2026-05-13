import { Router, type IRouter } from "express";
import healthRouter from "./health";
import propertiesRouter from "./properties";
import investorsRouter from "./investors";
import investmentsRouter from "./investments";
import distributionsRouter from "./distributions";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(propertiesRouter);
router.use(investorsRouter);
router.use(investmentsRouter);
router.use(distributionsRouter);
router.use(dashboardRouter);

export default router;
