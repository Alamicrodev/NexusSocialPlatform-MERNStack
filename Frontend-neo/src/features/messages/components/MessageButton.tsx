import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useGetOrCreateConversation } from "../hooks/useConversations";

//Button to start a converstaion with someone.

interface MessageButtonProps {
  username: string;
}

export function MessageButton({ username }: MessageButtonProps) {
  const navigate = useNavigate();
  const { mutate: getOrCreateConversation, isPending } =
    useGetOrCreateConversation();

  const handleClick = () => {
    getOrCreateConversation(username, {
      onSuccess: (conversation) => {
        console.log("navigating to:", `/messages/${conversation._id}`)
        navigate(`/messages/${conversation._id}`);
      },
    });
  };

  return (
    <Button variant="outline" size="sm" className="hover:cursor-pointer" onClick={handleClick} disabled={isPending}>
      {isPending ? "Loading…" : "Message"}
    </Button>
  );
}