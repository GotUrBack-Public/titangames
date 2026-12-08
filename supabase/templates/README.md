# E-Mail-Vorlagen für Benutzerkonten

Diese Dateien werden **nicht automatisch** veröffentlicht. Einfügen im Supabase-Dashboard unter
*Authentication → Emails → Templates* (Inhalt über *Source*). Betreffzeilen und Anleitung:
[docs/LIVEGANG.md, Abschnitt 7](../../docs/LIVEGANG.md#7-benutzerkonten-einschalten).

Die Sprache kommt aus den Nutzerdaten des Kontos (`lang`), die die Website beim Registrieren
mitschickt: `{{ if eq .Data.lang "en" }}` → Englisch, sonst Deutsch.

Lokal getestet mit Supabase CLI und Mailpit (Betreff und Inhalt in beiden Sprachen).
