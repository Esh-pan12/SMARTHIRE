import NextAuth from "next-auth"
import { auth } from "@/lib/auth"

// Extend the session type to include user id
declare module "next-auth" {
  interface Session {
    user: {
      id: string
      name?: string | null
      email?: string | null
      image?: string | null
    }
  }
}
