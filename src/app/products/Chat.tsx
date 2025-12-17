"use client";
import { useState } from "react";
import dynamic from "next/dynamic";
const C1Component = dynamic(
  () => import("@thesysai/genui-sdk").then((mod) => mod.C1Component),
  { ssr: false }
);

const ThemeProvider = dynamic(
  () => import("@thesysai/genui-sdk").then((mod) => mod.ThemeProvider),
  { ssr: false }
);

import { themePresets } from "@crayonai/react-ui";
import "@crayonai/react-ui/styles/index.css";

export default function Page() {
  const [response, setResponse] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [content, setContent] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    setIsStreaming(true);
    setResponse("");
    setError(null);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: { role: "user", content: content },
          threadId: "thread-1",
          responseId: Date.now().toString(),
        }),
      });

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let accumulatedResponse = "";

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) {
            setIsStreaming(false);
            break;
          }

          const chunk = decoder.decode(value, { stream: true });
          accumulatedResponse += chunk;
          setResponse(accumulatedResponse);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
      setIsStreaming(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "20px", maxWidth: "1200px", margin: "0 auto" }}>
      <div style={{ marginBottom: "20px" }}>
        <input
          type="text"
          placeholder="Ask about products..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyPress={(e) => e.key === "Enter" && !loading && fetchData()}
          disabled={loading}
          style={{
            padding: "12px",
            fontSize: "16px",
            border: "1px solid #ddd",
            borderRadius: "8px",
            width: "300px",
            marginRight: "10px",
          }}
        />
        <button
          onClick={fetchData}
          disabled={loading || !content.trim()}
          style={{
            padding: "12px 24px",
            fontSize: "16px",
            backgroundColor: loading ? "#ccc" : "#007bff",
            color: "#fff",
            border: "none",
            borderRadius: "8px",
            cursor: loading ? "not-allowed" : "pointer",
          }}
        >
          {loading ? "Loading..." : "Send"}
        </button>
      </div>

      {error && (
        <div style={{ color: "red", marginBottom: "20px" }}>Error: {error}</div>
      )}

      {response && (
        <ThemeProvider mode="dark" theme={themePresets.candy}>
          <C1Component c1Response={response} isStreaming={isStreaming} />
        </ThemeProvider>
      )}
    </div>
  );
}
