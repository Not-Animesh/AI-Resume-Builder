"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

type AIAction =
  | "improve_summary"
  | "improve_experience"
  | "improve_project"
  | "improve_achievement";

interface AIButtonProps {
  action: AIAction;
  content: string;
  onResult: (result: string) => void;
  label?: string;
}

export function AIButton({
  action,
  content,
  onResult,
  label = "Improve with AI",
}: AIButtonProps) {
  const [loading, setLoading] = useState(false);
  const [suggestion, setSuggestion] = useState("");
  const [showSuggestion, setShowSuggestion] = useState(false);

  async function generateSuggestion() {
    if (!content.trim()) {
      return;
    }

    try {
      setLoading(true);

      const response = await fetch("/api/ai/resume", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action,
          content,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "AI request failed.");
      }

      if (!data.result) {
        throw new Error("AI returned an empty response.");
      }

      console.log("AI RESULT:", data.result);

      setSuggestion(data.result);
      setShowSuggestion(true);
    } catch (error) {
      console.error("AI error:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Something went wrong while generating the AI suggestion."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleAccept() {
    if (!suggestion) {
      return;
    }

    onResult(suggestion);

    setSuggestion("");
    setShowSuggestion(false);
  }

  function handleCancel() {
    setSuggestion("");
    setShowSuggestion(false);
  }

  async function handleTryAgain() {
    setSuggestion("");
    await generateSuggestion();
  }

  return (
    <div className="space-y-3">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={generateSuggestion}
        disabled={loading || !content.trim()}
      >
        {loading ? "Improving..." : `✦ ${label}`}
      </Button>

      {showSuggestion && suggestion && (
        <div className="rounded-md border bg-muted/30 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-muted-foreground">
              AI Suggestion
            </p>

            <span className="text-[10px] text-muted-foreground">
              Review before applying
            </span>
          </div>

          <div className="rounded-md border bg-background p-3">
            <p className="whitespace-pre-wrap text-sm leading-relaxed">
              {suggestion}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              onClick={handleAccept}
            >
              Accept
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleTryAgain}
              disabled={loading}
            >
              {loading ? "Generating..." : "Try Again"}
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleCancel}
              disabled={loading}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}