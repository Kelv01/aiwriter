"use client";

import Link from "next/link";
import { FaTwitter, FaGithub, FaLinkedin } from "react-icons/fa";
import { HiSparkles } from "react-icons/hi";

export function Footer() {
  return (
    <footer className="border-t border-border/40 bg-background py-8 mt-auto">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0 text-xs text-muted-foreground">
          
          {/* Logo & Copyright */}
          <div className="flex flex-col sm:flex-row items-center space-y-2 sm:space-y-0 sm:space-x-4">
            <Link href="/" className="flex items-center space-x-2">
              <div className="flex h-6 w-6 items-center justify-center rounded bg-primary text-primary-foreground">
                <HiSparkles className="h-3.5 w-3.5" />
              </div>
              <span className="text-sm font-bold tracking-tight text-danube-950 dark:text-danube-50">
                Qolhuman
              </span>
            </Link>
            <span className="hidden sm:inline text-border/60">|</span>
            <span>
              &copy; {new Date().getFullYear()} Qolhuman. All rights reserved.
            </span>
          </div>

          {/* Simple Navigation Links */}
          <div className="flex flex-wrap justify-center items-center gap-6">
            <Link href="#pricing" className="hover:text-foreground transition-colors">
              Pricing
            </Link>
            <Link href="/contact" className="hover:text-foreground transition-colors">
              Contact
            </Link>
            <Link href="#" className="hover:text-foreground transition-colors">
              Terms of Service
            </Link>
            <Link href="#" className="hover:text-foreground transition-colors">
              Privacy Policy
            </Link>
            
            {/* Social Icons */}
            <div className="flex items-center space-x-3 ml-2 border-l border-border/40 pl-5">
              <Link href="#" className="hover:text-foreground transition-colors" aria-label="Twitter">
                <FaTwitter className="h-4 w-4" />
              </Link>
              <Link href="#" className="hover:text-foreground transition-colors" aria-label="GitHub">
                <FaGithub className="h-4 w-4" />
              </Link>
              <Link href="#" className="hover:text-foreground transition-colors" aria-label="LinkedIn">
                <FaLinkedin className="h-4 w-4" />
              </Link>
            </div>
          </div>

        </div>
      </div>
    </footer>
  );
}
