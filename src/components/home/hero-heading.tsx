type HeroHeadingProps = {
  className?: string;
};

export function HeroHeading({ className }: HeroHeadingProps) {
  return (
    <h1
      className={
        className ??
        "font-heading text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl"
      }
    >
      <span className="text-[#2d2d2d] dark:text-foreground">Learn</span>
      <br />
      <span className="text-[#315DA8]">Without Limits</span>
    </h1>
  );
}