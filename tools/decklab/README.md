# DECKLAB

[Uruchom DECKLAB](https://artur6789.github.io/web4biz/demos/decklab/) lub otwórz [index.html](../../demos/decklab/index.html) w aktualnej przeglądarce. Nie wymaga instalacji, konta ani internetu. Lokalny generator korzysta z ilustracji i reguł w JavaScript. Wybierz kategorię, wpisz opis i kliknij „Generuj grafikę”. Kolejne kliknięcie zmienia kompozycję. W kategorii Napis wpisz sam tekst. W pozostałych możesz podać krótkie hasło w cudzysłowie. Serce zapisuje do 12 projektów w IndexedDB na tym urządzeniu, pod tym samym adresem. Blokada pamięci, tryb prywatny lub otwarcie pliku inną metodą mogą uniemożliwić trwały zapis.

PNG ma przezroczyste tło, szerokość 800 pikseli i przedstawia aktualnie wybraną stronę deski. Wymiary oraz otwory są poglądowe. Do produkcji potrzebny jest szablon drukarni ze spadami i odpowiednią rozdzielczością.

## Opcjonalny tryb AI

1. Zainstaluj Node.js 22 lub nowszy. W kopii repozytorium przejdź do katalogu `tools/decklab`. Utwórz plik `.env` obok `server.mjs`, zawierający jedną linię `OPENAI_API_KEY=twoj_klucz`. Nigdy nie wgrywaj .env na hosting WWW ani do repozytorium i nie udostępniaj go innym.
2. Uruchom w tym folderze `node --env-file=.env server.mjs`. Uruchomienie `node server.mjs` bez klucza pozostawia generator lokalny.
3. Otwórz http://127.0.0.1:3000 i pod przyciskiem „Generuj grafikę” wybierz „Zmień tryb”, a potem „Włącz płatne generowanie AI”. Dopiero „Generuj z AI” prześle opis i kategorię do OpenAI. Ustawienia kształtu, rozmiaru i podglądu nie powodują dodatkowych zapytań. W trybie AI kolory opisz w tekście.
4. Generowanie jest płatne według cennika API, niezależnie od abonamentu ChatGPT. Wymaga dostępu do modelu. Domyślnie używany jest gpt-image-2.5-flare. Dla innego obsługiwanego modelu można dodać w .env linię `OPENAI_IMAGE_MODEL=gpt-image-1.5`. Serwer ogranicza generacje do 8 prób na godzinę na uruchomiony proces oraz jednego żądania naraz. Zatrzymanie procesu klawiszami Ctrl+C resetuje limit.

Serwer przeznaczony jest do użytku lokalnego. Na zwykłym FTP zadziała sam index.html w wersji lokalnej. Publiczna usługa z AI wymaga hostingu backendu, HTTPS, uwierzytelniania, trwałych limitów i kontroli kosztów. Kod nie zapisuje opisów ani odpowiedzi na dysku serwera. Dostawca API przetwarza zapytania zgodnie z własnymi zasadami.

Dokumentacja API https://developers.openai.com/api/docs/guides/image-generation

Krój Anton, podzbiór znaków. Licencja SIL Open Font License w index.html.

