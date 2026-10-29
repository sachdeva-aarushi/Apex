import "@/hooks/useAuth";

declare module "@/hooks/useAuth" {
  interface ApexUser {
    user_metadata?: {
      full_name?: string;
      name?: string;
      user_name?: string;
      preferred_username?: string;
      role?: string;
      [key: string]: any;
    };
    app_metadata?: {
      role?: string;
      [key: string]: any;
    };
  }
}

