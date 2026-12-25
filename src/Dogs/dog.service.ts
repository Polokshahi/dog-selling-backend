import prisma from "../lib/prisma";

type DogPayload = {
    name: string;
    breed: string;
    gender: "Male" | "Female";
    age: number;
    price: number;
    description: string;
    image?: string;
    healthStatus: "Healthy" | "Vaccinated";
}



const createDog = async (payload: DogPayload) => {
    const result = await prisma.dog.create({
        data:{
            ...payload,
            age: Number(payload.age),
            price: Number(payload.price),
        }
         
    })

    return result

}


const getAllDogs = async (page: number, limit: number) => {

    const skip = (page - 1) * limit;

    // 1. সব Dog-এর সংখ্যা বের করো
    const totalDogs = await prisma.dog.count();

    // 2. নির্দিষ্ট Page-এর Dog বের করো
    const dogs = await prisma.dog.findMany({
        skip,
        take: limit,
        orderBy: {
            createdAt: "desc"
        }
    });

    // 3. মোট কতটি Page হবে হিসাব করো
    const totalPages = Math.ceil(totalDogs / limit);

    return {
        data: dogs,
        totalDogs,
        totalPages,
        currentPage: page,
    };
};

const getDogById = async (id: string) => {
    const result = await prisma.dog.findUnique({
        where: {
            id: id
        }
    })

    return result
}


const deleteDog = async (id: string) => {
    const result = await prisma.dog.delete({
        where: {
            id: id
        }
    })

    return result


}


const updateDog = async (id: string, data: DogPayload) => {
    try{
        const result = await prisma.dog.update({
        where:{
            id: id
        },
        data: data
    })

    return result
    }catch(error){
        console.log(error);
    }
}



export const dogService = {
    createDog,
    getAllDogs,
    deleteDog,
    updateDog,
    getDogById

}