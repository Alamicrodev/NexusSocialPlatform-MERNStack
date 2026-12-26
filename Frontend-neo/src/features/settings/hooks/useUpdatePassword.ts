import { useMutation } from "@tanstack/react-query";
import { updatePassword } from "../api/settingsApi";


//tanstackQuery useMutation function to update the user Password :)) 

export const useUpdatePassword = () => useMutation({ mutationFn: updatePassword });
