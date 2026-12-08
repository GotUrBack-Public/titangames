import type { ElementType } from "react";

/**
 * Spieltitel als Display-Satz. Ein Doppelpunkt im Titel wird zu zwei Punkten
 * in der Spielfarbe – dieselben Punkte wie auf der Ausbruchs-Karte.
 * Der Doppelpunkt bleibt am vorderen Wort, damit der Umbruch danach fällt.
 */
export function GameTitle({
  title,
  as: Tag = "h1",
  className = "",
  dotClassName = "bg-g-accent",
  id,
}: {
  id?: string;
  title: string;
  as?: ElementType;
  className?: string;
  dotClassName?: string;
}) {
  const parts = title.split(":");
  return (
    <Tag id={id} className={`display ${className}`}>
      {/* Screenreader lesen den Titel normal vor; die Grafik-Punkte sind versteckt */}
      <span className="sr-only">{title}</span>
      {parts.map((part, i) => (
        <span key={i} aria-hidden="true" className="whitespace-nowrap">
          {part}
          {i < parts.length - 1 && (
            <>
              <span className="relative ml-[0.04em] mr-[0.02em] inline-block h-[0.56em] w-[0.17em]">
                <span className={`absolute left-0 top-0 aspect-square w-full ${dotClassName}`} />
                <span className={`absolute bottom-0 left-0 aspect-square w-full ${dotClassName}`} />
              </span>
              {/* erlaubt den Umbruch direkt nach dem Doppelpunkt */}
              <wbr />
            </>
          )}
        </span>
      ))}
    </Tag>
  );
}
