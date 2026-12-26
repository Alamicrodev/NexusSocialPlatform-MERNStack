import { io, type Socket } from 'socket.io-client'
import { env } from '@/config/env'


//factory function that creates (but doesn't yet connect) a Socket.IO client instance.


export function createSocket(accessToken: string): Socket {    //intakes the JWT accessToken,  
  
  return io(env.socketUrl, {  //io() is the Socket.IO client constructor.  //env.socketUrl is the server url that the socket will try to connect to.                                       
    auth: { token: accessToken },  // this is the auth token which will be sent, during the very first handshake and to establish the connection. 
    autoConnect: false,            //don't connect right here, wait for me to do socket.connect()
  })                               // btw by socket I mean the object created by this function.
}


// This auth object is captured once, at the moment io() is called(connection established): it's a snapshot, not a live reference.
// If your token later refreshes, this existing socket keeps using the old token value unless you either:
//socket.auth = { token: newToken }
//socket.disconnect().connect() // forces a new handshake with the updated auth
//or 
//or you simply call createSocket(newToken) again to get a whole new instance, but you will have to disconnect old one by doing socket.disconnect.

