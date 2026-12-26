import { useMyProfile } from "../hooks/useMyProfile";
import { ReferralLinkCard } from "../components/ReferralLinkCard";
import { useUpdateProfile } from "../hooks/useUpdateProfile";
import {useState, useRef, useEffect, type ChangeEvent, type FormEvent} from'react'
import { Skeleton } from "@/components/ui/skeleton";
import { Camera } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { getErrorMessage } from "@/lib/errors";

// Update Profile(profilePicture, bio) page in settings 

const BIO_MAX = 200;   //max characters allowed for bio 

export function ProfileTab() {
    const {data, isLoading} = useMyProfile(); 
    const {mutate, isPending, isSuccess, error, reset} = useUpdateProfile(); 
    
    const fileRef = useRef<HTMLInputElement>(null)   //holds the ref to the file input element, we will need to call it on button click event etc.

    const [bio, setBio] = useState(""); 
    const [file, setFile] = useState<File | null>(null); 
    const [preview, setPreview] = useState<string | null>(null); 
    const [fileError, setFileError] = useState<string | null>(null); 

    const savedBio = data?.user.bio ?? ""; 

    useEffect(() => setBio(savedBio), [savedBio]); 
    
    //clean up function: file upload > browser creates preview url(for the peek) > component unmounts(or another different item uploaded) > old preview url not needed > so we get rid of that url :)  
    useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

    if (isLoading || !data) return <Skeleton className="h-64 w-full max-w-md"/>; 

    const { user } = data;
    const dirty = file !== null || bio !== savedBio;   //data has not changed at all 
    
    //handles file upload(for profile picture) on the onChange event of input 
    const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
        const picked = e.target.files?.[0];   //picks the first file in the list of picked files
        e.target.value = ""  //resets the input, so it forgets what was selected (imagine picking picture.png then another picture.png from same folder, onChangeEvent won't trigger, this func won't run even tho files are different)
        //but don't worry we already saved our file in picked variable

        if (!picked) return;  
        if (!picked.type.startsWith("image/")) {
            setFileError("Please choose an image file."); 
            return; 
        }

        setFileError(null);  //clears any earlier error message.
        reset();   //resets the useUpdateProfile mutation query > clears the result of a previous upload mutation request > old success or error states disappear 
        setFile(picked);    
        setPreview(URL.createObjectURL(picked)); 
    }; 

    const handleSubmit = (e:FormEvent) => {
        e.preventDefault(); 
        if (!dirty || isPending) return; 
        mutate(
            {
                bio: bio !== savedBio ? bio : undefined, 
                profilePicture: file ?? undefined,
            }, 
            {onSuccess: ()=> {setFile(null); setPreview(null); }}
        );
    };

    return (

      <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Profile</h2>
        <p className="text-sm text-muted-foreground">Your picture and bio are public.</p>
      </div>

        {/* profile picture update section */}
      <div className="flex flex-wrap items-center gap-4 rounded-2xl border bg-muted/20 p-4">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="group relative rounded-full hover:cursor-pointer"
          aria-label="Change profile picture"
        >
          <Avatar className="h-20 w-20">
            <AvatarImage src={preview ?? user.profilePicture} alt={user.username} />
            <AvatarFallback>{user.username.slice(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
          <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
            <Camera className="h-5 w-5 text-white" />
          </span>
        </button>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
        <div>
          <p className="font-medium">@{user.username}</p>
          <Button type="button" variant="link" className="h-auto p-0 hover:cursor-pointer" onClick={() => fileRef.current?.click()}>
            Change photo
          </Button>
        </div>
      </div>
      {fileError && <p className="text-sm text-destructive">{fileError}</p>}

      {/* update bio section */}
      <div className="space-y-2">
        <label htmlFor="bio" className="text-sm font-medium">Bio</label>
        <Textarea
          id="bio"
          value={bio}
          maxLength={BIO_MAX}
          rows={4}
          onChange={(e) => { setBio(e.target.value); reset(); }}
          placeholder="Tell people a little about yourself"
        />
        <p className="text-right text-xs text-muted-foreground">{bio.length}/{BIO_MAX}</p>
      </div>

      {error && <p className="text-sm text-destructive">{getErrorMessage(error)}</p>}
      {isSuccess && !dirty && <p className="text-sm text-muted-foreground">Profile updated.</p>}

      <Button type="submit" disabled={!dirty || isPending} className="hover:cursor-pointer">
        {isPending ? "Saving…" : "Save changes"}
      </Button>

      <ReferralLinkCard username={user.username} referralCount={user.referralCount} />
    </form>


    )


}
