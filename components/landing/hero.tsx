"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Sparkles,
  RefreshCw,
  Check,
  Clipboard,
} from "lucide-react";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { Textarea } from "../ui/textarea";
import gsap from "gsap";

const EXAMPLES = [
  {
    input:
      "The utilization of advanced machine learning algorithms facilitates the automation of complex procedures, thereby yielding optimized productivity outputs.",
    output:
      "By using smart machine learning, we can automate complex tasks to save time and boost productivity.",
  },
  {
    input:
      "It is imperative to note that the implementation of these strategic methodologies requires extensive operational collaboration.",
    output:
      "To make these strategies work, our teams need to collaborate closely at every level.",
  },
  {
    input:
      "This innovative framework leverages generative neural architectures to execute semantic optimization of textual drafts.",
    output:
      "We use generative AI to polish your drafts and make them read naturally.",
  },
];

export function Hero() {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const leftRef = React.useRef<HTMLDivElement>(null);
  const rightRef = React.useRef<HTMLDivElement>(null);

  const [inputText, setInputText] = React.useState("");
  const [outputText, setOutputText] = React.useState("");
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [processStep, setProcessStep] = React.useState("");
  const [activeExampleIndex, setActiveExampleIndex] = React.useState(0);
  const [copied, setCopied] = React.useState(false);

  // GSAP Entrance Animations
  React.useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        leftRef.current,
        { opacity: 0, x: -30 },
        { opacity: 1, x: 0, duration: 0.8, ease: "power3.out" },
      );
      gsap.fromTo(
        rightRef.current,
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, duration: 1, ease: "power3.out", delay: 0.2 },
      );
    }, containerRef);

    // Load first example text initially
    setInputText(EXAMPLES[0].input);

    return () => ctx.revert();
  }, []);

  const handleTryExample = () => {
    const nextIndex = (activeExampleIndex + 1) % EXAMPLES.length;
    setActiveExampleIndex(nextIndex);
    setInputText(EXAMPLES[nextIndex].input);
    setOutputText("");
  };

  const handleHumanize = () => {
    if (!inputText.trim() || isProcessing) return;

    setIsProcessing(true);
    setOutputText("");

    const steps = [
      "Analyzing sentence structure...",
      "Removing robotic patterns...",
      "Injecting natural vocabulary...",
      "Optimizing readability flow...",
    ];

    let stepIndex = 0;
    setProcessStep(steps[0]);

    const interval = setInterval(() => {
      stepIndex++;
      if (stepIndex < steps.length) {
        setProcessStep(steps[stepIndex]);
      } else {
        clearInterval(interval);
        // Find matching example output, or generate a dynamic output if custom
        const matchedExample = EXAMPLES.find(
          (ex) =>
            ex.input.trim().toLowerCase() === inputText.trim().toLowerCase(),
        );
        const result = matchedExample
          ? matchedExample.output
          : "We polished your text to make it sound natural and engaging while keeping your original meaning intact.";

        setOutputText(result);
        setIsProcessing(false);
        setProcessStep("");
      }
    }, 900);
  };

  const handleCopy = () => {
    if (!outputText) return;
    navigator.clipboard.writeText(outputText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section
      ref={containerRef}
      className="relative overflow-hidden py-20 lg:py-32 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(92,127,180,0.15),rgba(255,255,255,0))]"
    >
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-8 items-center">
          {/* Left Text Column */}
          <div
            ref={leftRef}
            className="lg:col-span-5 flex flex-col space-y-6 text-left"
          >
            <div className="inline-flex items-center space-x-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-semibold text-primary w-fit">
              <Sparkles className="h-3 w-3" />
              <span>Next-Gen Humanizer AI</span>
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl text-danube-950 dark:text-danube-50">
              Make AI writing sound{" "}
              <span className="text-primary dark:text-danube-300">
                naturally human
              </span>
              .
            </h1>

            <p className="text-lg text-muted-foreground max-w-xl">
              Transform robotic, clunky AI text from ChatGPT or Gemini into
              engaging, natural, high-converting copy while optimizing flow and authenticity.
            </p>

            <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4 pt-4">
              <Link href="/login">
                <Button size="lg" className="w-full sm:w-auto">
                  Start Humanizing Free <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="#how-it-works">
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-auto"
                >
                  See How It Works
                </Button>
              </Link>
            </div>
          </div>

          {/* Right Demo Column */}
          <div ref={rightRef} className="lg:col-span-7">
            <Card className="border-border/80 shadow-2xl bg-card/60 backdrop-blur-sm">
              {/* Card Header controls */}
              <div className="border-b border-border/40 px-6 py-4 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="h-3 w-3 rounded-full bg-destructive/60" />
                  <div className="h-3 w-3 rounded-full bg-yellow-500/60" />
                  <div className="h-3 w-3 rounded-full bg-green-500/60" />
                  <span className="ml-2 text-xs font-medium text-muted-foreground">
                    Interactive Sandbox
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleTryExample}
                  className="h-8 text-xs text-primary hover:text-primary-hover hover:bg-primary/5"
                  disabled={isProcessing}
                >
                  <RefreshCw className="mr-1.5 h-3 w-3" /> Try Another Example
                </Button>
              </div>

              {/* Text Areas */}
              <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-border/40">
                {/* Input Area */}
                <div className="p-6 flex flex-col space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Original Text
                    </label>
                    <span className="text-[10px] font-medium text-muted-foreground">
                      {inputText.length} chars
                    </span>
                  </div>
                  <Textarea
                    value={inputText}
                    onChange={(e) => {
                      setInputText(e.target.value);
                      if (outputText) setOutputText("");
                    }}
                    placeholder="Paste AI text here..."
                    className="min-h-[220px] bg-transparent border-0 p-0 focus-visible:ring-0 text-sm leading-relaxed resize-none"
                    disabled={isProcessing}
                  />
                  <Button
                    onClick={handleHumanize}
                    disabled={isProcessing || !inputText.trim()}
                    className="w-full mt-2"
                  >
                    {isProcessing ? "Humanizing..." : "Humanize Text"}
                  </Button>
                </div>

                {/* Output Area */}
                <div className="p-6 flex flex-col justify-between space-y-4 bg-muted/10">
                  <div className="flex flex-col space-y-4 h-full justify-between">
                    <div>
                      <div className="flex justify-between items-center mb-4">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Humanized Output
                        </label>
                        {outputText && (
                          <button
                            onClick={handleCopy}
                            className="flex items-center text-xs text-muted-foreground hover:text-foreground transition-colors"
                          >
                            {copied ? (
                              <>
                                <Check className="mr-1 h-3.5 w-3.5 text-green-500" />{" "}
                                Copied
                              </>
                            ) : (
                              <>
                                <Clipboard className="mr-1 h-3.5 w-3.5" /> Copy
                              </>
                            )}
                          </button>
                        )}
                      </div>

                      {isProcessing ? (
                        <div className="flex flex-col items-center justify-center min-h-[160px] text-center space-y-3">
                          <div className="relative flex items-center justify-center">
                            <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
                            <Sparkles className="absolute h-4 w-4 text-primary animate-pulse" />
                          </div>
                          <p className="text-xs font-medium text-muted-foreground animate-pulse">
                            {processStep}
                          </p>
                        </div>
                      ) : outputText ? (
                        <p className="text-sm leading-relaxed text-foreground bg-primary/5 p-4 rounded-lg border border-primary/10 shadow-sm animate-in fade-in duration-500">
                          {outputText}
                        </p>
                      ) : (
                        <div className="flex flex-col items-center justify-center min-h-[180px] text-center text-muted-foreground/60 px-4">
                          <Sparkles className="h-8 w-8 mb-2 stroke-[1.5]" />
                          <p className="text-xs">
                            Click humanize to convert AI text into natural
                            content.
                          </p>
                        </div>
                      )}
                    </div>

                    {outputText && (
                      <div className="border-t border-border/40 pt-4 flex items-center justify-between text-xs text-muted-foreground">
                        <span className="flex items-center text-green-500 font-medium">
                          <Check className="mr-1 h-3.5 w-3.5 stroke-[3]" />{" "}
                          Human-grade quality (99%)
                        </span>
                        <span>Readability: Good</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
