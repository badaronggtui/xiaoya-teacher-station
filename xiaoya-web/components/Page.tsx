import { ReactNode } from "react";
import Topbar from "./Topbar";

type PageProps = {
  title: string;
  children: ReactNode;
  /** When true, content fills the viewport height below the top bar (e.g. chat/editor). */
  fill?: boolean;
};

export default function Page({ title, children, fill = false }: PageProps) {
  return (
    <div className="min-h-screen bg-canvas">
      <Topbar title={title} />
      <div
        className={
          fill
            ? "mx-auto flex h-[calc(100vh-4rem)] max-w-canvas flex-col px-6 py-4"
            : "mx-auto max-w-canvas px-6 py-6"
        }
      >
        {children}
      </div>
    </div>
  );
}
