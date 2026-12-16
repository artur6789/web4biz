# Dalej, razem

Polskojęzyczna witryna grupy wsparcia po psychoterapii. Katalog zawiera stronę, edytor kalendarza, lokalne fonty i obrazy. Działa na hostingu statycznym.

## Podgląd

Otwórz `index.html`. Edytor jest pod adresem `edytor.html`. Do pracy lokalnej można uruchomić `python3 -m http.server 3000` w katalogu strony i otworzyć `http://localhost:3000`. Strona najpierw wyświetla kadry WebP wyrenderowane z tej samej sceny co wersja 3D. Na telefonach, w Firefoksie, przy oszczędzaniu danych i bez wydajnego WebGL 2 pozostaje w tym trybie. Animacje kadrów i pisma używają CSS i SVG. Kliknięcie „Ruch” zatrzymuje animacje. Systemowe ograniczenie ruchu wyświetla wpisy od razu.

Na obsługiwanych komputerach z precyzyjnym wskaźnikiem po załadowaniu strony `story.js` dołącza Three.js, GLTFLoader i `krag.js`. Pierwsze przewinięcie powyżej 60 px uruchamia pobieranie wyposażenia pokoju. Przy utracie kontekstu WebGL wraca widok z kadrami. `pismo.js` zawiera wspólne litery i treść obu wersji notesu. Kadry w `assets/sceny/` są plikami statycznymi. Po zmianie wystroju warto je ponownie wyrenderować. Licencje są w katalogu `assets`.

## Aktualizacja kalendarza

1. Otwórz `edytor.html`. Dodaj wydarzenie lub wybierz istniejące. Spotkania mogą się powtarzać co tydzień, co dwa tygodnie lub co cztery tygodnie. Pole końca serii jest opcjonalne.
2. Aby przełożyć lub odwołać jedno wystąpienie, zaznacz je według pierwotnej daty w sekcji „Zmień jeden termin”. Przycisk „Przywróć” cofa wyjątek.
3. Pobierz `events.js` i podmień ten plik w katalogu strony. Szkic zapisuje się w przeglądarce organizatora. Dopiero podmiana pliku aktualizuje publiczny kalendarz.
4. Odwiedzający mogą pobrać wydarzenie jako plik `.ics`. Godziny odnoszą się do strefy Europe/Warsaw.

Edytor można otwierać z lokalnej kopii pakietu. Do publicznego działania strony wystarczą `index.html`, `style.css`, `site.js`, `story.js`, `pismo.js`, `krag.js`, `calendar.js`, `events.js` i `assets/`.

## Przed publikacją

Podmień demonstracyjne wydarzenia na własny harmonogram. Uzupełnij informacje o prowadzących, zasadach dołączenia, miejscu i sposobie kontaktu zgodnie z rzeczywistą organizacją grupy. Teksty strony są w `index.html`. W edytorze można wyłączyć oznaczenie przykładowych terminów.

Strona nie gromadzi zapisów uczestników. Przycisk „Dodaj do kalendarza” pobiera plik z terminem. Dane widoczne w kalendarzu są publiczne, więc wprowadzaj tam wyłącznie informacje przeznaczone do publikacji.
