import { SHARE_BASE_URL } from "@/constants/share";
import { Share } from "react-native";

interface shareLinkProps {
  type: string;
  id: string;
}
export const shareLink = async ({ type, id }: shareLinkProps) => {
  try {
    const shareUrl = `${SHARE_BASE_URL}?type=${type}&id=${id}`;
    await Share.share({
      message: shareUrl,
    });
  } catch (error: any) {
  }
};
