//remove this file in projects where mongoose is not needed.

import mongoose from "mongoose"

//there is no need to type complex return type and let TS infer it 
const connectDB = async (url: string) => {
    return mongoose.connect(url)
}

export default connectDB