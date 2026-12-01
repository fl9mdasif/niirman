/** The thin amber line beside a block of hero text. The parent needs `relative` and left padding. */
export function TextRail() {
  return (
    <span
      aria-hidden="true"
      className="absolute top-1 left-0 h-[calc(100%-0.5rem)] w-[2px] bg-gradient-to-b from-amber via-amber/70 to-transparent"
    />
  );
}
