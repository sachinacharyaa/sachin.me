"use client";

import { cn } from "@/lib/utils";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ReactNode, useEffect, useState } from "react";

const ROTATE_MS = 2000;

const GREETINGS: {
  lang: string;
  text: (name: string) => ReactNode;
}[] = [
  { lang: "en", text: (name) => `Hi, I'm ${name}` },
  { lang: "es", text: (name) => `Hola, soy ${name}` },
  { lang: "fr", text: (name) => `Salut, je suis ${name}` },
  { lang: "hi", text: () => "नमस्ते, मैं सचिन हूँ" },
  {
    lang: "ja",
    text: () => (
      <>
        こんにちは、
        <span className="whitespace-nowrap">サチンです</span>
      </>
    ),
  },
];

const LATIN = new Set(["en", "es", "fr"]);

interface RotatingGreetingProps {
  name: string;
  className?: string;
  delay?: number;
}

export default function RotatingGreeting({
  name,
  className,
  delay = 0,
}: RotatingGreetingProps) {
  const lines = GREETINGS.map((greeting) => ({
    lang: greeting.lang,
    text: greeting.text(name),
  }));
  const english = `Hi, I'm ${name}`;
  const [index, setIndex] = useState(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion !== false) return;

    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % lines.length);
    }, ROTATE_MS);

    return () => window.clearInterval(id);
  }, [reduceMotion, lines.length]);

  const lineClass = (lang: string) =>
    cn(className, "leading-tight", !LATIN.has(lang) && "tracking-normal");

  if (reduceMotion) {
    return <span className={lineClass("en")}>{english}</span>;
  }

  const line = lines[index];

  return (
    <div className="grid">
      <span className="sr-only">{english}</span>
      {lines.map((item) => (
        <span
          key={`sizer-${item.lang}`}
          aria-hidden
          className={cn(
            lineClass(item.lang),
            "invisible col-start-1 row-start-1 select-none"
          )}
        >
          {item.text}
        </span>
      ))}
      <AnimatePresence>
        <motion.span
          key={line.lang}
          lang={line.lang}
          aria-hidden
          initial={{ y: 10, opacity: 0, filter: "blur(8px)" }}
          animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
          exit={{ y: -10, opacity: 0, filter: "blur(8px)" }}
          transition={{
            duration: 0.35,
            delay: index === 0 ? delay : 0,
            ease: "easeOut",
          }}
          className={cn(lineClass(line.lang), "col-start-1 row-start-1")}
        >
          {line.text}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}
