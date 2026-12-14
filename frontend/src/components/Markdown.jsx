import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";

// Renders Markdown; fenced code blocks with a language get syntax highlighting
export default function Markdown({ content }) {
  return (
    <ReactMarkdown
      components={{
        pre: ({ children }) => <>{children}</>,
        code({ node, className, children, ...props }) {
          const match = /language-(\w+)/.exec(className || "");
          if (!match) {
            return <code className={className} {...props}>{children}</code>;
          }
          return (
            <SyntaxHighlighter style={oneDark} language={match[1]} PreTag="div">
              {String(children).replace(/\n$/, "")}
            </SyntaxHighlighter>
          );
        },
      }}
    >
      {content}
    </ReactMarkdown>
  );
}
