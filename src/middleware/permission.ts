

import { Request, Response, NextFunction } from 'express';
import { auth } from '../lib/auth';
export const checkPermission = async (req: Request, res: Response, next: NextFunction) =>{


try{
    const session = await auth.api.getSession({
       headers: req.headers as Record<string, string>,

    });

    


  

    if(!session){
        res.status(401).send('Unauthorized');
        return;
    }


    if (session.user.role !== "admin") {
    return res.status(403).json({
      message: "Admin access required",
    });
  }


    next();






}catch(err){
    console.log(err)
}
    


  


}