import {
  OpenAPIRegistry,
  OpenApiGeneratorV3,
  extendZodWithOpenApi,
} from "@asteasolutions/zod-to-openapi"    //this library extends zod.
import { z } from "zod"                    

// extends zod with openapi methods e.g z.openapi(...) 
extendZodWithOpenApi(z)              //zod primarily is used to build validation schemas and TS types.  


export const registry = new OpenAPIRegistry()   //imagine it as an empty notebook, 
// Every doc file(src/docs) imports and writes to this same registry:
// registry.registerPath({
//     method: "get",
//     path: "/users"        //The registry simply collects everything. It doesn't generate any documentation yet.
// })


// ─── Security scheme ──────────────────────────────────────────────────────────
registry.registerComponent("securitySchemes", "bearerAuth", {
  type: "http",
  scheme: "bearer",           //This tells OpenAPI: "My API supports Bearer Token authentication".
  bearerFormat: "JWT",
})

//generates an returns an openAPI document JSON, when called.
//this document will be used by swagger and will be served as api docs.
export const generateOpenAPIDocument = () => {              
  const generator = new OpenApiGeneratorV3(registry.definitions)    //registry.definitions is essentially everything we stored in registery

  return generator.generateDocument({          //generates and returns an OpenAPI document 
    openapi: "3.0.0",                         
    info: {
      title: "Nexus API",
      version: "1.0.0",
      description: "Nexus social media platform API documentation",
    },
    servers: [
      {
        url: new URL(process.env.SERVER_URL || "http://localhost:5000").origin,
        description: "Development server",
      },
    ],
  })
}


//the benefit of this is that everytime the server runs it write a new openAPI document based on what we store in registery.
//what we store in registry, most of it is depending on zod schemas which we already created for path validations. 
//this means for most of our docs update automatically if we make changes to any module controller or expected input. 