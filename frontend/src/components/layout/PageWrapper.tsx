"use client";

import React from "react";
import { PageShell } from "./PageShell";

interface PageWrapperProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
  contentClassName?: string;
}

export function PageWrapper({
  title,
  subtitle,
  children,
  actions,
  className,
  contentClassName,
}: PageWrapperProps) {
  return (
    <PageShell
      title={title}
      subtitle={subtitle}
      actions={actions}
      className={className}
      contentClassName={contentClassName}
    >
      {children}
    </PageShell>
  );
}

export { PageShell };
