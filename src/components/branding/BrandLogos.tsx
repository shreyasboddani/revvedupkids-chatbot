import Image from "next/image";

interface BrandLogoProps {
  className?: string;
  decorative?: boolean;
  priority?: boolean;
}

export function RevvedUpKidsLogo({
  className,
  decorative = false,
  priority = false,
}: BrandLogoProps) {
  return (
    <Image
      src="/branding/revvedupkids-logo.png"
      alt={decorative ? "" : "Revved Up Kids"}
      width={500}
      height={463}
      className={className}
      priority={priority}
    />
  );
}

export function LearnAILogo({
  className,
  decorative = false,
}: Omit<BrandLogoProps, "priority">) {
  return (
    <Image
      src="/branding/learnai-logo.png"
      alt={decorative ? "" : "LearnAI"}
      width={1254}
      height={1254}
      className={className}
    />
  );
}
