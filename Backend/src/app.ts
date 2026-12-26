import express, { Application, Request, Response, NextFunction } from "express"


// for path and fs(filesystem) module 
import path from "path"
import fs from "fs" 


// imports routes (we'll add these as we build modules)
import authRoutes from "./modules/auth/auth.routes"
import userRoutes from "./modules/users/users.routes"
import postRoutes from "./modules/posts/posts.routes"
import commentRoutes from "./modules/comments/comments.routes"
import messageRoutes from "./modules/messages/messages.routes"
import notificationRoutes from "./modules/notifications/notifications.routes"
import blogRoutes from "./modules/blogs/blogs.routes"
import adminRoutes from "./modules/admin/admin.routes"
import reportRoutes from "./modules/reports/reports.routes"
import paymentRoutes from "./modules/payments/payments.routes"      //we have not put in the stripe keys yet

//import the cronJobs
import "./jobs/monthlyEmail.job"  // registers the cron job   //not needed right now


// import swagger to generate and then serve API documentations. 
import swaggerUi from "swagger-ui-express"
import { generateOpenAPIDocument } from "./config/swagger"

// import docs
import "./docs/auth.docs"         
import "./docs/users.docs"     //just by importing these 
import "./docs/posts.docs"     //registry.registerPath(...) in these files is executed. 
import "./docs/comments.docs"  //so all paths records and info is added to the registry.
import "./docs/notifications.docs"
import "./docs/messages.docs"  //registry that we created in src/config/swagger.ts 
import "./docs/admin.docs"     //OpenAPI document is created from this registry. 
import "./docs/reports.docs"   //We pass this OpenAPI document to Swagger.
import "./docs/blogs.docs"
import "./docs/payments.docs"

// Middleware imports
import  errorHandlerMiddleware  from "./middleware/errorHandler.middleware"
import  notFoundMiddleware  from "./middleware/notFound.middleware"
import cookieParser from "cookie-parser"   


// Extra security middleware 
import helmet from "helmet"     //adds security related http headers 
import cors from "cors"         //allows other websites to access your api
import rateLimit from "express-rate-limit"

// Custom middleware
import detectClient from "./middleware/detectClient.middleware"   

//passport for google OAuth
import passport from "./config/passport"   //we are not using googleOauth yet


// load react build from production 
const frontendBuildPath = path.join(__dirname, "..", "..", "Frontend-neo", "dist")  // Vite outputs to /dist
const frontendBuildExists = fs.existsSync(frontendBuildPath)


// create express app
const app: Application = express()

// security middleware 
app.set("trust proxy", 1) //get user's ipaddress instead of proxy's(Heroku, CloudFlare, Render etc)'s ip. aka the system sitting between the user and our backend server. Otherwise rate limit won't work properly.
// app.use(helmet())                          //sets and secures various HTTP response headers   //prevents: XSS(cross site scripting), Clickjacking Defence(embedding our application inside hidden frames, eg they can hide our site below and show something else on top, the user clicks something else and button below gets clicked), Mime Sniffing(incorrectly interpreting files as executable code), enforces HTTPS(only go to secure links), Hide Server info(eg stack used)
// editing some helmet things to run only in production:
const isProd = process.env.NODE_ENV === "production"
const socketCspOrigin = process.env.SERVER_URL
  ? new URL(process.env.SERVER_URL).origin.replace(/^https:/, "wss:").replace(/^http:/, "ws:")
  : null

app.use(
  helmet({
    referrerPolicy: { policy: "strict-origin-when-cross-origin" },
    contentSecurityPolicy: {
      useDefaults: true,
      directives: {
        imgSrc: ["'self'", "data:", "blob:", "https://res.cloudinary.com", "https://tile.openstreetmap.org", "https://*.googleusercontent.com"],
        mediaSrc: ["'self'", "blob:", "https://res.cloudinary.com"],
        connectSrc: ["'self'", "https://res.cloudinary.com", ...(socketCspOrigin ? [socketCspOrigin] : [])],
        "upgrade-insecure-requests": isProd ? [] : null,
      },
    },
    hsts: isProd,
  })
)

app.use(cors({                 
  origin: true,  // allow these sites to make requests > tighten this in production
  credentials: true,                       // needed for cookies (refresh token)
}))

// process.env.CLIENT_URL ||"*"

app.use(rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 minutes
  max: 1000,                  // max 1000 requests alowed.
  standardHeaders: true,      // Return rate limit info in RateLimit-* headers
  legacyHeaders: false,
}))

// body parsing middleware 
app.use( (req, res, next) => {                           //mini custom middlware function 
  if (req.originalUrl === "/api/v1/payments/webhook")    //don't run express.json() if the link is this, api/v1/payments/webhook route needs raw body.
    {   return next() }              //simply go to next middleware
  express.json()(req,res,next)      //otherwise for other links use express.json(), it returns a middlware function, we execute it right here passing in (req,res,next) [bcz we already put it in a wrapper middleware].      
})          
//app.use(express.json())                 //uncomment and use normal, if your not using payment processing(Stripe Webhook) in your app, remove above custom middlware.        
app.use(express.urlencoded({ extended: true }))  // for form data
app.use(cookieParser())   //for parsing cookies


//initialize passport for google Oauth
app.use(passport.initialize())    //from config/passport.ts  //not using these routes yet

//custom middleware: detects if the request is coming from a mobile app and makes every req object's isMobile(property) = true. 
app.use(detectClient)



//api documentation routes
//must be registered before the frontend catch-all route and before the error handlers.
app.use("/api/v1/docs", swaggerUi.serve, swaggerUi.setup(generateOpenAPIDocument()))   //generateOpenAPIDocument generates these docs and swaggerUI serves them. 
app.get("/api/v1/docs.json", (req, res) => res.json(generateOpenAPIDocument()));    


// Older verification emails may contain a duplicate slash after SERVER_URL.
// Normalize only API paths so those links still reach their intended route.
app.use((req, _res, next: NextFunction) => {
  // Rewrite `//api/...` as `/api/...` without changing the query string or token.
  req.url = req.url.replace(/^\/{2,}(api\/)/, "/$1")
  // Continue through Express so the normalized request can match its API route.
  next()
})
// api routes
app.use("/api/v1/auth", authRoutes)
app.use("/api/v1/users", userRoutes)
app.use("/api/v1/posts", postRoutes)
app.use("/api/v1/comments", commentRoutes)
app.use("/api/v1/messages", messageRoutes)
app.use("/api/v1/notifications", notificationRoutes)
app.use("/api/v1/blogs", blogRoutes)
app.use("/api/v1/admin", adminRoutes)
app.use("/api/v1/reports", reportRoutes)
app.use("/api/v1/payments", paymentRoutes)  // usually seen before express.json()   //not using these routes because stripe not configured
// api/v1/payments/webhook route needs raw body — so usually apps register that specific route before express.json(), we don't, because we simply above stopped express.json() from running for that specific link.   
// Stripe verifies the signature against the exact raw bytes, so if express.json() runs first, signature verification fails.


// health check route (for Railway/Render/Docker) 
// without _ in req variable: typescript cries "req is declared but never used". 
app.get("/healthz", (_req: Request, res: Response) => {
  res.status(200).json({ status: "ok", timestamp: new Date().toISOString() })
})

// api base root 
app.get("/api", (_req: Request, res: Response) => {
  res.status(200).json({ message: "Nexus API", version: "v1", docs: "/api/v1/docs" })
})


//front-end paths 
if (frontendBuildExists) {
  app.use(express.static(frontendBuildPath))
  app.get("*", (req: Request, res: Response, next: NextFunction) => {
    if (req.path.startsWith("/api")) return next()   
    res.sendFile(path.join(frontendBuildPath, "index.html"))
  })
}

// error handling middleware (must be LAST) 
app.use(notFoundMiddleware)
app.use(errorHandlerMiddleware)

export default app