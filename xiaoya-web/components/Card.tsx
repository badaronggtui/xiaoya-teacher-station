import { ReactNode } from "react";

export type CardPadding = "none" | "sm" | "md" | "lg";

const paddingMap: Record<CardPadding, string> = {
  none: "",
  sm: "p-3",
  md: "p-5",
  lg: "p-6",
};

type CardProps = {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  padding?: CardPadding;
  as?: "div" | "section" | "article";
};

export default function Card({
  children,
  className = "",
  hover = false,
  padding = "none",
  as: Tag = "div",
}: CardProps) {
  return (
    <Tag
      className={`bg-surface rounded-card border border-border shadow-card ${paddingMap[padding]} ${
        hover ? "transition-shadow hover:shadow-md" : ""
      } ${className}`}
    >
      {children}
    </Tag>
  );
}
