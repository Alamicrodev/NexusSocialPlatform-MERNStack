
// Redux store setup, root providers

import { configureStore } from '@reduxjs/toolkit'
import authReducer from '@/features/auth/authSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,              
  },
})

export type RootState = ReturnType<typeof store.getState>    //store.getState() is a function(note the store we created above), we get the typeof that function, then ReturnType is a TypeScript utility type that extracts the return type of the function type. 
export type AppDispatch = typeof store.dispatch              //store.dispatch is also a function, but here we don't want the type of what dispatch returns. Instead, we want dispatch itself. 

