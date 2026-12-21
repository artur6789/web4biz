# FORMA — Meble na wymiar

Koncepcyjny konfigurator dwóch mebli dla portfolio web4biz. Pierwszy ekran pokazuje kolekcję FORMA. Do wyboru są komoda Linea oraz stół Onda. Ustawienia obu mebli pozostają dostępne przy przełączaniu modeli do czasu odświeżenia strony.

## Oglądanie

Pobierz plik `FORMA-Kolekcja.html` i otwórz go w przeglądarce z włączonym JavaScriptem. Grafiki, fonty i kod są wbudowane w plik. Systemowy podgląd załączników może wyłączyć interakcje.

- Wybierz komodę albo stół. Próbki drewna zmieniają wykończenie mebla. Kliknij znacznik z plusem, żeby poznać szczegóły.
- Przewijaj sekcję „Konstrukcja” lub przechodź między etapami strzałkami. Przy włączonym ograniczeniu ruchu i na niskich ekranach etapy zmieniasz ręcznie.
- W konfiguratorze możesz ponownie wybrać model. Dla komody zmienisz wymiary, szuflady i uchwyty. Dla stołu dostosujesz wymiary, grubość blatu i wykończenie podstaw. Podgląd stołu można przełączyć na widok z góry.
- „Wymiary” pokazują rzut z przodu i z boku. Przycisk „Pobierz PDF” generuje lokalnie kartę A4 z rysunkiem i kodem projektu.
- Pod „Udostępnij projekt” skopiujesz kod lub wczytasz go na innym urządzeniu. Działają też starsze kody komody. Przykładowe kody to `L1-220-75-50-4-1-1` dla Linea i `O2-200-75-95-5-0-1` dla Onda. W wersji na serwerze możesz także skopiować link do projektu.
- W stopce można zmienić materiał i skopiować aktualny kod. Wybrany gatunek drewna widać na komodzie lub stole oraz w napisie FORMA.

Wizualizacje wygenerowano na potrzeby projektu. Zdjęcia i animacja konstrukcji przedstawiają modele wzorcowe. Własne wymiary i opcje są widoczne w konfiguratorze i na karcie PDF. Rysunki są poglądowe.

## Wycena

Przycisk „Otwórz e-mail” przygotowuje szkic w programie pocztowym na adres demonstracyjny `kontakt@web4biz.pl`. Użytkownik sam wysyła zapytanie. Może też skopiować jego treść. Dane z formularza nie są zapisywane w bazie. Przed komercyjnym wdrożeniem ustaw docelowego odbiorcę w `src/settings.js`, zaktualizuj opis demonstracji i potwierdź dopuszczalne kombinacje wymiarów ze stolarzem.

## Wersja na serwer

Na serwer HTTP lub HTTPS wgraj zawartość katalogu `dist/`, łącznie z `static/`. Działają ścieżki względne. Nie trzeba instalować Node.js na hostingu.

## Rozwój

Projekt przetestowany na Node.js 24. W katalogu ze źródłami wykonaj `npm ci`, potem `npm run dev`. Polecenie `npm run build` tworzy `dist/` i samodzielny plik `FORMA-Kolekcja.html`. Gotową wersję serwerową uruchomisz przez `npm run preview`.

- Astro, React i Tailwind CSS odpowiadają za strukturę, interakcje i style. GSAP ScrollTrigger steruje rozkładaniem mebli i ruchem liter w stopce. Motion obsługuje przejścia podglądu, zakładek i okien dialogowych.
- W `src/components/UI.jsx` zaadaptowano trzy wzorce Watermelon UI — Continuous Tabs, Scrub Slider i Copy Confirm. Inspiracją dla typograficznej stopki była galeria [footer.design](https://www.footer.design/). Własny znak z fakturą drewna jest rysowany w SVG w `src/components/Footer.jsx`.
- Modele SVG znajdziesz w `src/components/Cabinet.jsx` i `src/components/Table.jsx`. Plik `src/profile.js` definiuje wspólną geometrię modeli, rzutów i wydruku. W `src/settings.js` znajdziesz ustawienia, wymiary w centymetrach i reguły walidacji.
- Karta PDF powstaje w `src/pdf.js`. Grafiki WebP i fonty są w `public/`, a informacje o licencjach w `dist/licenses.txt`.

## Publikacja w web4biz

Po zbudowaniu projektu skopiuj zawartość `dist/` do `../../demos/forma/` i usuń poprzednie wersje plików z nazwami zawierającymi hash w katalogu `static/`. Katalog źródłowy `tools/forma/` pozostaje w repozytorium. Z głównego katalogu repozytorium uruchom `node tools/build-pages.cjs` dla GitHub Pages lub `WEB4BIZ_BASE_PATH=/ node tools/build-pages.cjs` dla domeny web4biz.pl.
