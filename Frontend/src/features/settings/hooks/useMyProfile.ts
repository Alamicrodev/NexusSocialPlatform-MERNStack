import { useQuery } from "@tanstack/react-query";
import { getMyProfile } from "../api/settingsApi";
import { useAppSelector } from "@/app/hooks";
 
//tanstack hook to get myProfile for settings. 
//yes this also gets users notification preferences, 
//theme preferences, and stripeSubscriptionId

export const useMyProfile = () => {
  const isLoggedIn = useAppSelector((s) => !!s.auth.accessToken);  //checks if there is an access token only then the query is allowed to run

  return  useQuery({ queryKey: ["users", "me"], 
           queryFn: getMyProfile, 
           enabled: isLoggedIn,
           staleTime: Infinity }); //never go stale by yourself, only we mark it stale when updating user data in settings like preferences and notifications. 

  }