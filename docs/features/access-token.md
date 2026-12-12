# Feature: Zugriffs-Token für den Coach-Endpunkt

Status: geplant

## Ziel

Die öffentliche Route `POST /api/coach-summary` soll nur von Personen genutzt werden können, die einen Einladungs-Token kennen. Es gibt weiterhin **kein Nutzerkonto und kein Login**. Der Token ist ein gemeinsames Passwort, das Missbrauch durch Fremde (und damit OpenAI-Kosten) verhindert.

## Nicht-Ziele

- Keine Nutzerverwaltung, keine Sessions, keine individuellen Tokens.
- Kein Schutz der Seite selbst. Das Journal liegt im localStorage des Browsers.
- Kein Schutz des Backends. Es ist privat und wird nur über die Vercel-Bindung aufgerufen.

## Entwurf

### Server

- Umgebungsvariable `ACCESS_TOKEN`, nur für den **Frontend-Service** gesetzt (Vercel → Settings → Environment Variables, als Sensitive markieren).
- Niemals als `NEXT_PUBLIC_…` anlegen, sonst landet der Token im Browser-Bundle.
- Lokal: `frontend/.env.local` (nicht im Git).
- Ist `ACCESS_TOKEN` **nicht gesetzt**, lässt die Route alle Anfragen durch. So funktionieren lokale Entwicklung und Docker Compose ohne Token.
- Die Route [route.ts](../../frontend/app/api/coach-summary/route.ts) prüft den Header `X-Access-Token`:
  - Fehlt er oder ist er falsch: `401` mit `{"error":"unauthorized"}`.
  - Vergleich mit `crypto.timingSafeEqual` (Längen vorher prüfen).
  - Die Prüfung läuft **vor** dem Lesen des Bodys und vor dem Backend-Aufruf.

### Browser

- Speicherort: localStorage, Schlüssel `morningdiary.accessToken`.
- Einladungslink: `https://diary.thorstenweiskopf.de/#t=<token>`.
  - Beim Start liest die App das Fragment, speichert den Token und entfernt das Fragment per `history.replaceState`.
  - Ein Fragment wird nicht an den Server gesendet und taucht nicht in Logs auf.
- Der Coach-Client in [client.ts](../../frontend/lib/api/client.ts) sendet den Token als Header `X-Access-Token`, falls vorhanden.

### Fehlender oder falscher Token

- Der Client behandelt `401` wie "Coach nicht verfügbar". Das Journal funktioniert weiter.
- Optional ein dezenter Hinweis: "Coach-Zusammenfassung ist nur mit Einladungslink verfügbar."

## Aufgaben

1. Route: Token-Prüfung mit `timingSafeEqual`, `401`-Antwort, Bypass wenn `ACCESS_TOKEN` fehlt.
2. Client: Token aus localStorage lesen und als Header senden.
3. Token-Übernahme: Fragment `#t=` beim App-Start auslesen, speichern, aus der Adresszeile entfernen.
4. UI: `401` als "nicht verfügbar" behandeln (ggf. Hinweistext).
5. Tests (siehe unten).
6. Doku: [architektur.md](../../doc/architektur.md) und README um `ACCESS_TOKEN` ergänzen, Eintrag in [VERCEL-TODO.md](../../VERCEL-TODO.md).
7. Betrieb: Token erzeugen, in Vercel setzen, neu deployen, Link verteilen.

## Betrieb

- Token erzeugen: `openssl rand -hex 24` (URL-sicher, passt ins Fragment).
- **Rotation** (z. B. nach Weitergabe): `ACCESS_TOKEN` in Vercel ändern, neu deployen, neuen Link verteilen. Alte Links verlieren sofort die Coach-Funktion.
- Die Rate-Limit-Regel in der Vercel-Firewall (Path `/api/coach-summary`, POST) und das OpenAI-Budget-Limit bleiben zusätzlich bestehen.

## Tests

- Route ohne `ACCESS_TOKEN`: Anfrage ohne Header wird durchgelassen.
- Route mit `ACCESS_TOKEN`: kein Header → `401`, falscher Header → `401`, richtiger Header → Weiterleitung an das Backend.
- Client: sendet `X-Access-Token`, wenn ein Token gespeichert ist, sonst keinen Header.
- Token-Übernahme: `#t=abc` wird gespeichert und aus der URL entfernt.

## Abnahmekriterien

- Ohne Token liefert `curl` gegen die Produktions-URL `401`.
- Mit Einladungslink funktioniert die Coach-Zusammenfassung in der App.
- Lokal und in Docker Compose funktioniert alles ohne Token-Konfiguration.
- Der Token erscheint weder im Client-Bundle noch in Server-Logs noch in der Adresszeile.

## Risiken

- Ein Token im localStorage ist per XSS auslesbar. Vertretbar, da er nur den Coach-Aufruf freischaltet.
- Wer den Token kennt, kann ihn weitergeben. Dagegen hilft nur Rotation.
- Der Token ersetzt weder Rate-Limit noch das OpenAI-Budget-Limit.
