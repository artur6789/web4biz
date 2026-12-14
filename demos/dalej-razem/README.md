# Dalej, razem

Polskojęzyczna witryna grupy wsparcia po psychoterapii. Katalog zawiera stronę, edytor kalendarza, lokalne fonty i obrazy. Działa na hostingu statycznym.

## Podgląd

Otwórz `index.html`. Edytor jest pod adresem `edytor.html`. Do pracy lokalnej można uruchomić `python3 -m http.server 3000` w katalogu strony i otworzyć `http://localhost:3000`. Przycisk „Ruch” wyłącza animację sceny. Przy systemowym ograniczeniu ruchu lub braku WebGL strona wyświetla przygotowaną ilustrację krzesła. Model i tekstury są generowane w `krag.js` przy użyciu lokalnej biblioteki Three.js. Licencja jest w katalogu `assets`.

## Aktualizacja kalendarza

1. Otwórz `edytor.html`. Dodaj wydarzenie lub wybierz istniejące. Spotkania mogą się powtarzać co tydzień, co dwa tygodnie lub co cztery tygodnie. Pole końca serii jest opcjonalne.
2. Aby przełożyć lub odwołać jedno wystąpienie, zaznacz je według pierwotnej daty w sekcji „Zmień jeden termin”. Przycisk „Przywróć” cofa wyjątek.
3. Pobierz `events.js` i podmień ten plik w katalogu strony. Szkic zapisuje się w przeglądarce organizatora. Dopiero podmiana pliku aktualizuje publiczny kalendarz.
4. Odwiedzający mogą pobrać wydarzenie jako plik `.ics`. Godziny odnoszą się do strefy Europe/Warsaw.

Edytor można otwierać z lokalnej kopii pakietu. Do publicznego działania strony wystarczą `index.html`, `style.css`, `site.js`, `krag.js`, `calendar.js`, `events.js` i `assets/`.

## Przed publikacją

Podmień demonstracyjne wydarzenia i przykładowe kadry na własne materiały. Uzupełnij informacje o prowadzących, zasadach dołączenia, miejscu i sposobie kontaktu zgodnie z rzeczywistą organizacją grupy. Teksty i podpisy galerii są w `index.html`. W edytorze można wyłączyć oznaczenie przykładowych terminów. Stopka i podpis galerii są częścią treści strony.

Strona nie gromadzi zapisów uczestników. Przycisk „Dodaj do kalendarza” pobiera plik z terminem. Dane widoczne w kalendarzu są publiczne, więc wprowadzaj tam wyłącznie informacje przeznaczone do publikacji.
