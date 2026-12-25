import { Router } from "express";
import { dogController } from "./dog.controller";


export const dogRouter = Router();

dogRouter.get("/dogs", dogController.getAllDogs);
dogRouter.get("/dogs/:id", dogController.getDogById);
dogRouter.post("/dogs", dogController.createDog);
dogRouter.delete("/:id", dogController.deleteDog);

dogRouter.put("/:id", dogController.updateDog);