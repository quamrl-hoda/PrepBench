import Image from "next/image";

import { cn } from "@/lib/utils";

type LearningImageProps = {
  className?: string;
  priority?: boolean;
};

export function LearningImage({ className, priority }: LearningImageProps) {
  return (
    <div
      className={cn(
        "relative aspect-[4/3] w-full overflow-hidden rounded-3xl shadow-lg shadow-black/5",
        className,
      )}
    >
      <Image
        src="/homepage/students-learning.jpg"
        alt="Students learning together with laptops in a collaborative workspace"
        fill
        priority={priority}
        className="object-cover"
        sizes="(max-width: 768px) 100vw, 40vw"
      />
    </div>
  );
}