"use client";

import { Check, Copy } from "lucide-react";
import { useRef, useState } from "react";
import type { HTMLAttributes } from "react";

type CodeBlockProps = HTMLAttributes<HTMLPreElement> & {
  "data-language"?: string;
};

const languageLabels: Record<string, string> = {
  bash: "Bash",
  css: "CSS",
  html: "HTML",
  java: "Java",
  javascript: "JavaScript",
  js: "JavaScript",
  json: "JSON",
  markdown: "Markdown",
  md: "Markdown",
  shell: "Shell",
  sql: "SQL",
  text: "Plain text",
  ts: "TypeScript",
  tsx: "TSX",
  typescript: "TypeScript",
};

function languageLabel(language: string) {
  return languageLabels[language.toLowerCase()] ?? language.replace(/(^|[-_])(\w)/g, (_, prefix, letter) => `${prefix ? " " : ""}${letter.toUpperCase()}`);
}

export function CodeBlock({ children, className, "data-language": language = "text", ...props }: CodeBlockProps) {
  const preRef = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);
  const label = languageLabel(language);

  async function copyCode() {
    const code = preRef.current?.innerText ?? "";
    await navigator.clipboard.writeText(code.replace(/\n$/, ""));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div className="code-block">
      <div className="code-block-toolbar">
        <span className="code-block-language">{label}</span>
        <button
          aria-label={copied ? `${label} code copied` : `Copy ${label} code`}
          className="code-copy-button"
          onClick={copyCode}
          title={copied ? "Copied" : "Copy code"}
          type="button"
        >
          {copied ? <Check aria-hidden="true" size={15} /> : <Copy aria-hidden="true" size={15} />}
        </button>
      </div>
      <pre className={className} data-language={language} ref={preRef} {...props}>
        {children}
      </pre>
    </div>
  );
}
