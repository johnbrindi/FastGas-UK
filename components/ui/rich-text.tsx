/** Renders admin-authored plain text safely: blank lines = paragraphs, "## " = heading, "1. " = list item. */
export function RichText({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  return (
    <div className="prose-content">
      {blocks.map((block, i) => {
        const lines = block.split("\n");
        const out: React.ReactNode[] = [];
        let list: string[] = [];
        const flush = (k: string) => {
          if (list.length) {
            out.push(
              <ol key={k}>
                {list.map((l, j) => (
                  <li key={j}>{l}</li>
                ))}
              </ol>,
            );
            list = [];
          }
        };
        lines.forEach((line, j) => {
          if (line.startsWith("## ")) {
            flush(`l${j}`);
            out.push(<h2 key={j}>{line.slice(3)}</h2>);
          } else if (/^\d+\.\s/.test(line)) {
            list.push(line.replace(/^\d+\.\s/, ""));
          } else {
            flush(`l${j}`);
            out.push(<p key={j}>{line}</p>);
          }
        });
        flush("end");
        return <div key={i}>{out}</div>;
      })}
    </div>
  );
}
