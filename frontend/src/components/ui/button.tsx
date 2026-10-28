import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  size?: "default" | "sm" | "lg" | "icon";
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", ...props }, ref) => {
    const baseStyles =
      "inline-flex items-center justify-center whitespace-nowrap rounded-full text-xs font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-40 select-none cursor-pointer active:scale-[0.98]";

    const variantStyles = {
      default:
        "bg-[#141414] text-white hover:bg-[#262626] shadow-sm hover:shadow-subtle active:bg-black",
      destructive:
        "bg-[#262626] text-white border border-neutral-800 hover:bg-[#333333]",
      outline:
        "border border-[#E4E4E7] bg-white text-[#141414] shadow-xs hover:bg-[#F4F4F5] hover:border-[#D4D4D8]",
      secondary:
        "bg-[#F4F4F5] text-[#141414] border border-transparent hover:bg-[#EAEAEA] active:bg-[#E0E0E0]",
      ghost:
        "text-[#141414] hover:bg-[#F4F4F5] hover:text-black",
      link:
        "text-[#141414] underline-offset-4 hover:underline p-0 h-auto font-medium",
    };

    const sizeStyles = {
      default: "h-9 px-4 py-2",
      sm: "h-7.5 rounded-full px-3 text-[11px]",
      lg: "h-11 rounded-full px-6 text-sm",
      icon: "h-9 w-9 p-0 rounded-full",
    };

    return (
      <button
        className={cn(baseStyles, variantStyles[variant], sizeStyles[size], className)}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button };
