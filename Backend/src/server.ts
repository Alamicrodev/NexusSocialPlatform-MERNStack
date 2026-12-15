// to use env vars 
import dotenv from "dotenv"
dotenv.config()

//import the app
import app from "./app"

//db connect (remove if not needed)
import connectDB  from "./config/connectDB" 
// import redisClient from "./config/redis"       //tbh we don't really need redis in this project

//cloudinary connect (remove if not needed)
import { connectCloudinary } from "./config/cloudinary"

//for initializing the socket (remove if not needed)
import http from "http"    //to create an http server for sockets 
import { initSocket } from "./socket/socket"
import { number } from "zod"


// env vars for starting the server 
const PORT = Number(process.env.PORT) || 5000
const DB_URL = process.env.DB_URL as string



const start = async (): Promise<void> => {
  try {
    // console.log("DB_URL =", JSON.stringify(process.env.DB_URL));
    await connectDB(DB_URL)
    console.log("MongoDB connected")

    // await redisClient.connect()
    // console.log("Redis connected")    //tbh rn we don't need redis in this project

    connectCloudinary()   //not awaited coz no real connection happening, it only saves credentials
    console.log("Cloudinary connected")

    // create HTTP server.
    // Intakes a request handler function (req, res) => {}, to handle incoming http reqs.
    // Espress app is that req handler function (but biggg one) 
    const httpServer = http.createServer(app)             // "whenever a req comes on the server, let express app handle it"
    
    // initialize our socket (for real time communication)
    initSocket(httpServer)               //from src/socket/socket.ts  Socket.io request httpServer to perform a handshake and create a websocket connection with client. 

    // Create an HTTP server and listen on the given port 
    httpServer.listen(PORT, '0.0.0.0', () => {           //
     console.log(`Server live on port ${PORT}`)
    })


    //if your app backend has no socket.io functionality, you can directly use Express app listen method to create server.
    // app.listen(PORT, () => {                              
    //   console.log(`Server live on port ${PORT}`)
    // })
    //note: app.listen is simply a shortcut to create http server, underneath it all:
    // const server = http.createServer(app)      //read just above what this is doing  
    // server.listen(5000)                        //finna not add callbackfunct and stuff like above ;)
    // we only open it up because socket requires the httpServer object, socket.IO then performs a handshake and upgrades the connection to add a WebSocket.

  } catch (err) {
    console.error("Failed to connect to database:", err)
    process.exit(1)   // exit cleanly instead of hanging
  }
}

start()