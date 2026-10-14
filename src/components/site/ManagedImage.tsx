import type { ImgHTMLAttributes } from "react";
import { useManagedMediaUrl } from "@/lib/site-media";

type ManagedImageProps = Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> & { src: string };

/** Uses the admin replacement when available and otherwise keeps the built-in image. */
export function ManagedImage({ src, ...props }: ManagedImageProps) {
  return <img {...props} src={useManagedMediaUrl(src)} />;
}
