import { dogService } from "./dog.service";
import { Request, Response } from "express";





const createDog = async(req: Request, res: Response) => {
    const data = req.body;

    const result = await dogService.createDog(data);
    res.status(201).json({
        message: "Dog created successfully",
        data: result,
    });
}

// getall dogs - pagination setup

const getAllDogs = async(req: Request, res: Response) => {

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const result = await dogService.getAllDogs(page, limit);
    res.status(200).json({
        message: "Dogs fetched successfully",
        data: result,
    });

}

const getDogById = async (req: Request, res: Response) => {
  const id = req.params.id;
  try{
    const result = await dogService.getDogById(id as string);
    res.status(200).json({
      success: true,
      message: "Dog fetched successfully",
      data: result,
    });

  }catch(error){
    res.status(500).json({
      success: false,
      message: "Failed to fetch dog",
    });
  }
}


const deleteDog = async (req: Request, res: Response) => {
  try {
    const id = req.params.id;

    console.log("Deleting Dog with ID:", id);

    const result = await dogService.deleteDog(id as string);

    res.status(200).json({
      success: true,
      message: "Dog deleted successfully",
      data: result,
    });

  } catch (error) {
    console.error("Delete Dog Controller Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete dog",
    });
  }
};

const updateDog = async (req: Request, res: Response) => {
  const id = req.params.id;
  const data = req.body;
  try{
    const result = await dogService.updateDog(id as string, data);
    res.status(200).json({
      success: true,
      message: "Dog updated successfully",
      data: result,
    });

  }catch(error){
    res.status(500).json({
      success: false,
      message: "Failed to update dog",
    });
  }
}



export const dogController ={
    createDog,
    getAllDogs,
    deleteDog,
    updateDog,
    getDogById
}