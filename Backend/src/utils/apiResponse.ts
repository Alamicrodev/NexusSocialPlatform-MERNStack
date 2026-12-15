//a default api response object 
//instead of returning a custom response everytime in a controller, we return this object

class ApiResponse<T> {
  statusCode: number
  message: string
  data: T

  constructor(statusCode: number, message: string, data: T) {
    this.statusCode = statusCode
    this.message = message
    this.data = data    //this is the data we will return
  }
}

export default ApiResponse