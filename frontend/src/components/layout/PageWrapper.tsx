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
  transparentBackdrop?: boolean;
}

export function PageWrapper({
  title,
  subtitle,
  children,
  actions,
  className,
  contentClassName,
  transparentBackdrop,
}: PageWrapperProps) {
  return (
    <PageShell
      title={title}
      subtitle={subtitle}
      actions={actions}
      className={className}
      contentClassName={contentClassName}
      transparentBackdrop={transparentBackdrop}
    >
      {children}
    </PageShell>
  );
}

export { PageShell };
