//customApiError 
//extends the default Error class by adding a status code 
//and whether the error was expected 

class ApiError extends Error {
  statusCode: number
  isOperational: boolean
  code?: string

  constructor(statusCode: number, message: string, code?: string) {
    super(message)
    this.statusCode = statusCode
    this.isOperational = true  // marks it as an expected/handled error
    this.code = code; 

    // restores the correct prototype chain — needed when extending built-in classes in TS
    Object.setPrototypeOf(this, ApiError.prototype)
  }
}

export default ApiError