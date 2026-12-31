import Image from "next/image";
import fallback from "@/assets/images/man.png";
import { cn } from "@/lib/utils";

type TAvatar = {
  src?: string | null;
  size: number;
  /** Leave empty when the name is written next to the picture. */
  alt?: string;
  className?: string;
};

const Avatar = ({ src, size, alt = "", className }: TAvatar) => (
  <Image
    className={cn("shrink-0 rounded-full border-2 border-secondary object-cover", className)}
    // Fixed, so that a picture that is not square is still shown as a circle.
    style={{ width: size, height: size }}
    src={src || fallback}
    width={size}
    height={size}
    alt={alt}
  />
);

export default Avatar;
