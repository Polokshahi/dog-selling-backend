import { Router } from "express";
import { dogController } from "./dog.controller.js";
import { checkPermission } from "../middleware/permission.js";


export const dogRouter = Router();

dogRouter.get("/", dogController.getAllDogs);
dogRouter.get("/:id", dogController.getDogById);
dogRouter.post("/", checkPermission, dogController.createDog);
dogRouter.delete("/:id", checkPermission, dogController.deleteDog);

dogRouter.put("/:id", checkPermission, dogController.updateDog);