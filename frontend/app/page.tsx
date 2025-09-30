'use client';

import { Button } from "@/components/ui/button";
import { Chrome } from "lucide-react";

export default function LoginPage() {
  // This is the URL to our backend's Google authentication endpoint
  const googleLoginUrl = "http://localhost:3001/auth/google";

  return (
    <main className="min-h-screen w-full bg-gradient-to-b from-background to-muted/40 dark:to-muted/20 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="border bg-card text-card-foreground rounded-2xl shadow-xl p-8 sm:p-10">
          <div className="flex items-center justify-center gap-2 mb-6">
            <div className="size-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
              <Chrome className="size-5" />
            </div>
            <span className="text-xs px-2 py-1 rounded-md border bg-secondary text-secondary-foreground">
              Beta
            </span>
          </div>

          <h1 className="text-center text-4xl font-bold tracking-tight">
            <span className="bg-gradient-to-r from-foreground to-foreground/60 bg-clip-text text-transparent">
              PermitFlow
            </span>
          </h1>
          <p className="mt-3 text-center text-sm text-muted-foreground">
            Secure, ephemeral, and seamless permit automation.
          </p>

          <div className="mt-8">
            <a href={googleLoginUrl} className="block">
              <Button size="lg" className="w-full">
                <Chrome className="mr-2 h-5 w-5" />
                Sign in with Google
              </Button>
            </a>
          </div>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-card px-2 text-muted-foreground">
                  By signing in, you agree to our Terms of Service
                </span>
              </div>
            </div>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} PermitFlow. All rights reserved.
        </p>
      </div>
    </main>
  );
}