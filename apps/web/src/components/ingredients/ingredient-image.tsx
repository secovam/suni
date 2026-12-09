import { cn } from "@suni/ui/lib/utils";
import { FlaskConical } from "lucide-react";
import { useState } from "react";

interface IngredientImageProps {
  src: string;
  /** Empty when the image only decorates a name shown next to it. */
  alt: string;
  className?: string;
}

export function IngredientImage({ src, alt, className }: IngredientImageProps) {
  const [failedSrc, setFailedSrc] = useState<string>();
  const showImage = src !== "" && failedSrc !== src;

  return (
    <div
      className={cn(
        "bg-muted text-muted-foreground flex shrink-0 items-center justify-center overflow-hidden rounded-lg",
        className
      )}
    >
      {showImage ? (
        <img
          alt={alt}
          className="size-full object-cover"
          loading="lazy"
          onError={() => setFailedSrc(src)}
          referrerPolicy="no-referrer"
          src={src}
        />
      ) : (
        <FlaskConical aria-hidden className="size-2/5" strokeWidth={1.5} />
      )}
    </div>
  );
}
