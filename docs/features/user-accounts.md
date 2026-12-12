# Feature: Minimale Nutzerkonten

Status: geplant (baut auf [access-token.md](./access-token.md) auf und ersetzt dessen gemeinsamen Token)

## Ziel

Jede eingeladene Person bekommt eine eigene Identität, ohne Passwort, ohne Registrierung und ohne Datenbank. Damit lässt sich einzelnen Freunden der Zugang entziehen, ohne alle anderen auszusperren, und die Nutzung pro Person begrenzen.

## Bewusst minimal

- **Kein Passwort, keine E-Mail, kein Registrierungsformular.** Konten legt nur der Admin an.
- **Keine Datenbank.** Die Konten stehen in einer Umgebungsvariable.
- **Journal bleibt im localStorage.** Es gibt keine serverseitige Speicherung und keine Synchronisation zwischen Geräten.
- Kein Rollenmodell, kein Admin-UI, kein Self-Service.

## Entwurf

### Konten

- Umgebungsvariable `ACCOUNTS` (nur Frontend-Service, Sensitive), JSON:
  `{"anna":"<sha256-hash-des-tokens>","ben":"<hash>"}`
- Der Admin erzeugt pro Person einen zufälligen Token (`openssl rand -hex 24`), speichert nur dessen SHA-256-Hash in `ACCOUNTS` und gibt der Person den Klartext-Token als Einladungslink.
- Konto entziehen = Eintrag löschen und neu deployen.
- Ist `ACCOUNTS` nicht gesetzt, ist die Prüfung aus (lokal und Docker unverändert nutzbar).

### Anmeldung

- Einladungslink `https://diary.thorstenweiskopf.de/#t=<token>`; die App speichert den Token wie im Access-Token-Feature im localStorage (`morningdiary.accessToken`) und entfernt das Fragment.
- "Anmeldung" heißt nur: Token vorhanden. Es gibt keine Session und kein Cookie.
- Abmelden: Token im localStorage löschen (Button in den Einstellungen).

### Prüfung in der Route

- [route.ts](../../frontend/app/api/coach-summary/route.ts) hasht den Header `X-Access-Token` mit SHA-256 und vergleicht mit allen Hashes aus `ACCOUNTS` (`timingSafeEqual`).
- Treffer liefert den Kontonamen; kein Treffer `401`.
- Der Kontoname wird nur geloggt (ohne Token), z. B. `coach-summary user=anna`, damit Nutzung und Missbrauch zuordenbar sind.

### Limit pro Person

- Das Vercel-Firewall-Rate-Limit kann den Header nicht als Schlüssel nutzen, daher bleibt es IP-basiert.
- Optional später: einfacher Tageszähler pro Konto (benötigt Speicher, z. B. Vercel KV). Erst bei Bedarf einführen.

## Aufgaben

1. Hilfsskript `scripts/new-account.sh <name>`: erzeugt Token, gibt Link und Hash für `ACCOUNTS` aus.
2. Route: `ACCOUNTS` lesen, Header hashen, vergleichen, Kontoname loggen.
3. Client und Token-Übernahme wie im Access-Token-Feature.
4. Abmelden-Button und Anzeige "angemeldet" (ohne Namen oder mit Namen aus einer Antwort, optional).
5. Tests: kein Token, falscher Token, gültiger Token, `ACCOUNTS` nicht gesetzt.
6. Doku: README, [architektur.md](../../doc/architektur.md), [VERCEL-TODO.md](../../VERCEL-TODO.md).

## Abnahmekriterien

- Ein Konto lässt sich entfernen, ohne dass andere Konten betroffen sind.
- Ohne gültigen Token liefert die Route `401`; mit gültigem Token funktioniert der Coach.
- Klartext-Token stehen weder im Repository, noch in Vercel, noch in Logs.
- Lokal und in Docker Compose funktioniert alles ohne Konfiguration.

## Nicht jetzt (mögliche Ausbaustufen)

- Serverseitige Journal-Speicherung und Geräte-Sync (braucht Datenbank und echte Anmeldung, z. B. Magic Link).
- Nutzungszähler pro Konto.
- Admin-Oberfläche.

## Risiken

- Wer seinen Link teilt, teilt sein Konto. Abhilfe: Konto entfernen.
- Ein verlorener localStorage (anderes Gerät, gelöschte Browserdaten) bedeutet Verlust von Token **und** Journal. Der Link muss erneut geöffnet werden; das Journal ist dann leer, außer es wurde exportiert.
- Eine Änderung von `ACCOUNTS` erfordert ein neues Deployment.
