# Natalia Perkowska Fotografia — wdrożenie i obsługa

Czysty HTML/CSS/JS (bez frameworków) + Cloudflare Pages Functions + KV (panel administratora). Treść strony jest w HTML-u (widoczna bez JS), a zmiany z panelu są wstrzykiwane po stronie serwera, więc Google widzi je od razu.

## 1. Wdrożenie (Cloudflare Pages)

1. **Repozytorium:** wgraj całą zawartość ZIP-a do GitHuba (bez `.wrangler`, `.dev.vars`).
2. **Domena:** proponowana `nataliaperkowska.pl` (jeszcze niezakupiona). Zmiana: `public/assets/js/dane.js` → `firma.domena` (albo w panelu: Dane firmy i RODO), potem `node narzedzia/zbuduj.mjs`.
3. **KV:** Cloudflare → Workers & Pages → KV → *Create namespace* (np. `np-tresci`). W projekcie Pages: *Settings → Bindings → KV namespace* → zmienna **`TRESCI`**. W repozytorium nie ma pliku `wrangler.toml` (jest `wrangler.toml.przyklad`): Cloudflare uznaje go za jedyne źródło konfiguracji i wywala wdrożenie przy nieprawdziwym ID KV. Wiązanie KV ustawiasz w panelu; w *Settings → Build* podaj *Build output directory* `public`, a *Build command* zostaw puste (strona jest już zbudowana). Jeśli wolisz konfigurację w pliku, zmień nazwę przykładu na `wrangler.toml` i wpisz prawdziwe ID namespace.
4. **Hasło do panelu:** startowe hasło to **`foto2026`** — działa od razu, bez żadnych ustawień w Cloudflare i GitHubie (potrzebna jest tylko baza KV `TRESCI`). Po pierwszym logowaniu wejdź w *Zmiana hasła* w panelu i ustaw własne (min. 8 znaków); zapisuje się w bazie i ma pierwszeństwo. Pulpit przypomina o zmianie, dopóki hasło jest startowe. Zapomniane hasło: usuń klucz `auth:hash` w KV (wraca `foto2026`). Opcjonalnie możesz ustawić `ADMIN_PASSWORD_HASH` i `SESSION_SECRET` (`node narzedzia/hash-hasla.mjs "hasło"`).
5. **Build:** *Framework preset: None*, *Build command:* puste (albo `node narzedzia/zbuduj.mjs`), *Build output directory:* `public`.
6. **Formularz (e-mail przez Resend):** `RESEND_API_KEY`, `MAIL_OD` (np. `Formularz <formularz@twojadomena.pl>`), `MAIL_DO` (adres odbiorcy). Bez zweryfikowanej domeny w Resend wiadomości dochodzą tylko na adres konta Resend.
7. **Opcjonalnie:** `TURNSTILE_SECRET` (+ klucz witryny w panelu) — antyspam. (Sekcja z Instagramem została usunięta ze strony głównej zgodnie z wytycznymi klientki; endpointy `/api/instagram` zostały w kodzie na wypadek powrotu, ale nic ich nie wywołuje.)

> ⚠️ **„Przeciągnij i upuść” folder w Cloudflare NIE uruchamia katalogu `functions/`** — panel, formularz i SSR nie zadziałają. Wdrażaj przez Git (lub `wrangler pages deploy`).

Test lokalny: `node narzedzia/dev-serwer.mjs` (atrapa KV w pamięci, hasło testowe `testowe-haslo-123`, port 8766) lub `npx wrangler pages dev public --kv TRESCI` z `.dev.vars`.

## 2. Bezpieczeństwo

- Hasło: tylko hash PBKDF2-SHA256 (sól, 100 000 iteracji); w kodzie jest wyłącznie hash hasła startowego `foto2026` (jawne hasło startowe jest znane każdemu, kto czyta ten plik — dlatego zmień je od razu po wdrożeniu). Zmiana hasła w panelu unieważnia pozostałe sesje.
- Sesja 8 h: ciasteczko HttpOnly + Secure + SameSite=Strict, podpis HMAC, sesje w KV.
- 5 nieudanych logowań / 15 min z jednego IP → blokada.
- Zapis tylko z nagłówkiem `X-CMS: 1` i zgodnym `Origin` (CSRF).
- Kopia 10 ostatnich zapisów + przywracanie (Panel → Kopia zapasowa).
- CSP i nagłówki w `_headers` (dopuszcza wyłącznie: Piksel Facebooka, Turnstile, mapę Google po kliknięciu).
- Formularz: honeypot, min. czas wypełnienia, limit 5/h, walidacja serwerowa, zgoda RODO.

## 3. Co gdzie edytować (panel ↔ strona)

Panel: `/#panel` lub kłódka w menu po lewej (na dole). Układ: **po lewej menu, pośrodku formularz edycji, po prawej podgląd całej podstrony na żywo** (przełącznik Komputer / Telefon). Zmiana pola od razu widać w podglądzie; kliknięcie dowolnego tekstu lub zdjęcia w podglądzie otwiera właśnie to pole (albo okno elementu listy: zdjęcie w galerii, opinia, pytanie FAQ, wpis na blogu). Elementy list (zdjęcia slidera i galerii, opinie, pakiety, vouchery, FAQ, wpisy) otwierają się w panelu bocznym przy podglądzie. Każde zdjęcie ma przełącznik widoczności („Pokazuj to zdjęcie na stronie”), a wszystkie napisy na przyciskach i w formularzu są w *Napisy i przyciski*. Na telefonie podgląd jest nad formularzem.

| Panel | Strona / sekcja |
|---|---|
| Slider i „Dlaczego warto?” | `/` — 6 zdjęć w sliderze (auto co N s, przesuwanie palcem), nagłówek, 4 kolumny |
| Opinie | `/#opinie` — karuzela ze strzałkami |
| Portfolio → Dzieci / Rodzina, Kobieta, Pary, Ciąża, Lifestyle | `/portfolio/<kategoria>/` — galeria 5 kolumn (powiększanie zdjęć) + edytowalny tekst SEO pod spodem (`# ` nagłówek, `## ` śródtytuł, `---` linia) |
| Portfolio → Kategorie (dodaj / usuń) | dodawanie nowej kategorii (własna strona `/portfolio/<nazwa>/`, pozycja w menu, kafelek), usuwanie, kolejność ▲▼, ukrywanie; nazwa, nagłówek, tytuł i opis dla Google, galeria i tekst SEO każdej kategorii. Kategorie dodane w panelu powstają po stronie serwera (jak wpisy bloga), więc wymagają wdrożenia przez Git z Functions. Usunięta kategoria zwraca 404 i znika z mapy strony. |
| Portfolio → strona przeglądowa | `/portfolio/` — 5 kafelków |
| Cennik i vouchery | `/cennik/` — tekst „Oferta fotograficzna”, 3 pakiety, sekcja Vouchery (tekst + zdjęcie + 2 przykładowe vouchery, edytowalne) |
| Regulamin, FAQ | `/regulamin/` — regulamin, pod nim FAQ rozwijane „+” (JSON-LD `FAQPage` tylko dla odpowiedzi oznaczonych jako potwierdzone) |
| Kontakt i formularz | `/kontakt/` — tekst u góry, formularz (Imię, Nazwisko, E-mail, Wiadomość) na szarym panelu |
| Blog | `/blog/` + `/blog/<tytul>/` — wpisy z datą publikacji „od”, wstrzymywaniem; własny adres i wpis w sitemap.xml |
| O mnie | `/o-mnie/` — zdjęcie po lewej, tekst i cytat po prawej |
| Logo i wygląd | wielkość logo nad menu (100–320 px; menu dopasowuje szerokość), kolory tła: menu po lewej (domyślnie białe), treści po prawej i paneli (galerie, opinie, formularz); przy ciemnym tle tekst i logo zmieniają się na jasne automatycznie |
| Logo i wygląd, Dane firmy i RODO, Menu strony, SEO, Piksel Facebooka, Wersje językowe, Hasło, Kopia | ustawienia |

Menu po lewej jest widoczne na każdej podstronie (od 701 px szerokości stale rozwinięte; poniżej, na telefonie, przycisk „Menu” w górnym pasku). Kolejność: Home, Portfolio (rozwijane: 5 kategorii), Cennik, Regulamin, Kontakt, Blog, O mnie.

**Blog i serwer:** wpisy dodane w panelu nie mają plików statycznych — strona wpisu i `sitemap.xml` powstają w `functions/_middleware.js` (SSR). Trzeba więc wdrożenia przez Git z włączonymi Functions (jak panel). Wstrzymany lub zaplanowany wpis zwraca 404.

**Przekierowania ze starych adresów** (`_redirects`): `/oferta/`→`/cennik/`, `/bony/`→`/cennik/#vouchery`, `/faq/`→`/regulamin/#faq`, `/opinie/`→`/#opinie`, `/aktualnosci/`→`/blog/`.

### Układ panelu (grudzień 2026)
- **Lewa kolumna:** wąskie menu zgrupowane tematycznie: Przegląd · Strona główna · Portfolio (z kategoriami) · Oferta · Pozostałe strony · Wygląd strony · SEO i marketing · Firma i konto. Nagłówki grup zwijają się i rozwijają; grupy ustawień są domyślnie zwinięte, a grupa z otwartą podstroną rozwija się sama.
- **Środek:** edycja treści wybranej podstrony. Edycja pozycji (zdjęcie, wpis, opinia) otwiera się w szufladzie obok podglądu.
- **Prawa kolumna:** podgląd całej strony na żywo (Komputer/Telefon, Cała/Do szerokości, Powiększ); kliknięcie elementu w podglądzie otwiera jego pole. Na telefonie i wąskim ekranie podgląd jest nad formularzem.
- Podgląd zawsze pokazuje wersję komputerową (1280 px) lub telefon (390 px) w skali, a przy zmianie czcionki lub tekstu nie „trzęsie się” (wysokość podglądu jest utrzymywana do czasu wczytania zdjęć).
- Podgląd na „Strona przeglądowa” nie trzęsie się (stały rozmiar okna podglądu i stałe miejsce na pasek przewijania).

### Stopka — logo Strony AI Wrocław
- Pod stopką każdej podstrony jest grafitowy pasek „Strona wykonana przez” z Twoim logo (`public/assets/img/logo-stronyaiwroclaw.png`, białe na przezroczystym tle, wycięte z grafiki z facebooka), z linkiem do www.stronyaiwroclaw.pl. Inny plik lub adres logo ustawisz w panelu: Firma i konto → Dane firmy → „Stopka: adres logo autora”.
- Naprawiono błąd w Cenniku (zbędny znacznik zamykający w sekcji voucherów odcinał stopkę od reszty strony i znikała ona przy przejściach między podstronami).

### Czcionki, tekst pod kafelkami portfolio, zgodność urządzeń (grudzień 2026)
- **Czcionki do wyboru** (w „Aa Cały blok” i na pasku edytora): Cormorant, Playfair Display i Bodoni Moda (obok Cormorant Garamond, Inter, Lora, Montserrat, Dancing Script, Georgia, Arial, Courier). Wszystkie hostowane lokalnie w `assets/fonts` (bez Google Fonts, zgodnie z RODO).
- **Tekst pod kafelkami z podkategoriami** (`/portfolio/`): Portfolio → Strona przeglądowa → „Tekst pod kafelkami”. Tekst roboczy jest **wymyślony przeze mnie** — zatwierdź lub zmień. Puste pole ukrywa sekcję.
- **Zgodność:** testowane w Chromium (Chrome/Edge) na 23 szerokościach 320–2560 px na 8 podstronach — brak przewijania poziomego i błędów w konsoli. Dodano: zapasowe jednostki wysokości (`vh` obok `svh`/`dvh`) dla starszych Safari, `viewport-fit=cover` i marginesy bezpieczne (iPhone z wycięciem), `color-scheme: light` (brak automatycznego przyciemniania), jednolite pola formularza w Safari/Firefox (16 px, bez przybliżania na iOS), wygładzanie czcionek, powiększenie treści na ekranach ≥1700 px i ≥2300 px. Kafelki kategorii układają się w jednym rzędzie od ok. 900 px. ⚠️ Safari i Firefox nie były uruchamiane (w moim środowisku jest tylko Chromium) — sprawdziłem je analizą kodu; obsługiwane od Safari/iOS 15.4, aktualnych Firefox, Chrome, Edge. Przed oddaniem klientce przejrzyj stronę na własnym iPhonie/Macu.

### Galerie: kolumny i odświeżanie stylów (grudzień 2026)
- Zdjęcia w kategoriach portfolio układają się w **maks. 5 kolumn** (jedno pod drugim, na całej szerokości): komputer ≥1280 px — 5, laptop — 4, tablet — 3, telefon — 2. Ustawienie: Logo, kolory, tła → „Maksymalna liczba zdjęć w rzędzie” (2–5; domyślnie 5).
- Liczba kolumn jest wpisana bezpośrednio w kod strony (nie tylko w arkusz CSS), więc nie zależy od wersji CSS w przeglądarce.
- **Możliwa przyczyna, że u klientki zdjęcia ułożyły się w jeden rząd:** przeglądarka lub CDN użyły starego pliku CSS po wdrożeniu (pliki CSS/JS były trzymane do godziny). Od teraz adresy plików mają numer wersji (`site.css?v=…`) i nagłówek `must-revalidate`, więc po każdym wdrożeniu pobierają się świeże. Gdyby problem wrócił po wdrożeniu tej wersji: odśwież twardo (Ctrl+F5) i sprawdź w Cloudflare, czy wdrożenie dotyczy gałęzi produkcyjnej.

### Poprawki wg uwag klientki (29 grudnia 2026)
- **„Dlaczego warto?”** — większy odstęp między tytułem a kolumnami oraz między kolumnami.
- **Portfolio** — pole z opisem pod galerią i pod kafelkami ma szerokość ok. 3 środkowych zdjęć (66% szerokości, min. 40 rem).
- **Kontakt** — większe odstępy; dane kontaktowe w 4 kolumnach: cienka ikona nad tekstem (telefon, e-mail, Instagram, Facebook; Profil Firmy w Google tylko gdy wpisany), bez podkreśleń. Dane pochodzą z *Firma i konto → Dane firmy*.
- **Blog** — treść wpisu na pełną szerokość strony (do 92 rem).
- **Instagram na stronie głównej** — pasek „Obserwuj nas na Instagramie”: 6 zdjęć w rzędzie (3 na telefonie) i biały przycisk „Instagram @zaczarowane_sesje” z linkiem do profilu. Edycja: panel → *Strona główna → Instagram* (włącz/wyłącz, tytuł, tekst przycisku, wybór i kolejność zdjęć). Adres profilu bierze się z *Firma i konto → Dane firmy*. ⚠️ Zdjęcia nie są pobierane automatycznie z Instagrama (wymagałoby to tokenu Meta i zgody RODO) — wybiera je właścicielka w panelu.
- **Panel** — nad każdym polem tekstowym wyświetla się „Czcionka: … · Rozmiar: … pt” dla miejsca kursora (jak na stronie, po kliknięciu w pole).
- **Treści wymyślone:** 6 zdjęć w pasku Instagram to zdjęcia zastępcze z portfolio — podmień na własne.

## 4. Uwagi projektowe (zmiany względem briefu)

- **Edytor tekstu (jak w WordPressie):** każde pole tekstowe widoczne na stronie ma nad sobą pasek narzędzi: styl akapitu (akapit, nagłówki 2–4, cytat), pogrubienie, kursywa, podkreślenie, przekreślenie, listy, wyrównanie, link, czcionka, rozmiar (pt), wcięcia, wklejanie jako zwykły tekst, czyszczenie formatowania, znaki specjalne, linia pozioma, kolor, cofnij/ponów. Formatuje się zaznaczony fragment (np. jedno słowo), bez znaczników z gwiazdek. Zapis to oczyszczony HTML z białej listy znaczników (skrypty i obce atrybuty są usuwane zarówno przy wklejaniu, jak i przy wyświetlaniu na stronie). Stare teksty z gwiazdkami nadal działają i zamieniają się w HTML dopiero po pierwszej edycji pola. Przycisk „Aa Cały blok” zostaje dla ustawień całego bloku (szerokość, interlinia).
- **Portfolio — przegląd:** szerokość strefy z kafelkami kategorii ustawiasz w panelu (Portfolio → Strona przeglądowa, 40–100%, domyślnie 96%).
- **Wygląd tekstów:** pod każdym tekstem edytowalnym w panelu jest przycisk „Aa Wygląd tekstu”: czcionka (6 czcionek hostowanych lokalnie + kilka systemowych), wielkość liter, interlinia, odstęp między literami, grubość, kursywa, wielkie/małe litery, wyrównanie, kolor oraz szerokość bloku tekstu (20–100%) z jego położeniem. Zmiany widać od razu w podglądzie, a zapis trafia też do wersji dla Google (SSR). Na telefonie duże rozmiary liter są zmniejszane automatycznie.
- **Podgląd w panelu:** po lewej widać całą stronę (przełączniki: Komputer / Telefon, Cała strona / Dopasuj do szerokości, ukrywanie menu paneli), po prawej formularz edycji; kliknięcie elementu w podglądzie otwiera jego pole.
- **Ustawienie zdjęć:** przy każdym zdjęciu w panelu (galerie, slider, pakiety, voucher, wpisy, O mnie) jest podgląd z punktem centralnym (klik lub przeciągnięcie) oraz wybór: *Wypełnij kadr* (przycięcie wg punktu) albo *Pokaż całe zdjęcie* (bez przycinania). Świeżo wgrane zdjęcie ma domyślnie „w całości”; zdjęcia już istniejące zostają „wypełnij kadr”. Galerie portfolio zajmują prawie całą szerokość strony (kafelki ok. 170 px, liczba kolumn dopasowuje się do szerokości).

- **Płynność przejść:** strona przechodzi między podstronami bez przeładowania (mały router w `site.js`): menu po lewej stoi w miejscu, treść przenika (tylko `opacity` i lekki ruch), a nowa podstrona jest pobierana już po najechaniu na link i ma wczytane pierwsze zdjęcia, zanim się pojawi. Przyciski „wstecz/dalej”, adresy, tytuły, dane dla Google i Piksel (PageView/ViewContent przy każdej odsłonie) działają jak zwykle. Gdyby coś poszło nie tak, następuje zwykłe przejście na adres. Wyłączone u osób z ustawieniem „ogranicz ruch”.
- **Piksel Facebooka** dodany na prośbę klientki: ładuje się dopiero po zgodzie (baner z równorzędnymi „Akceptuję”/„Odrzuć”), zdarzenia PageView, ViewContent (oferta, cennik), Contact (tel./e-mail), Lead (formularz, bez danych osobowych); „Ustawienia cookies” w stopce; polityka prywatności opisuje Meta (współadministrowanie, transfer do USA).
- **Logo klientki** użyte bez przerysowywania; wersje ciemna/jasna to tylko przekolorowanie; favicony i ikony PWA z monogramu.
- **Zdjęcia:** wszystkie zdjęcia (slider, 5 galerii, pakiety, voucher, wpisy bloga, portret na „O mnie”) to zdjęcia z Unsplash (bezpłatna licencja Unsplash, bez obowiązku podawania autora; część ujęć kadrowana). Są to zdjęcia poglądowe — docelowo zastąp je realizacjami Natalii (panel → Galeria / Logo i wygląd; te same nazwy plików albo wgranie w panelu). Zdjęcia osób z banków nie mają zgód na wykorzystanie w reklamie konkretnej usługi, więc nie traktuj ich jako zdjęć „z sesji”. Identyfikatory części zdjęć (z pierwszej wersji strony; pełnej listy zdjęć dodanych w przebudowie nie spisałem): `images.unsplash.com/photo-` + 1526835746352-0b9da4054862, 1476703993599-0035a21b17a9, 1739312023925-19eca8ca00aa, 1742624110229-a5e70b9722ba, 1608293937040-b41543161dba, 1762912913358-c39d7ff09ff8, 1763478986815-99cfdf2f7c79, 1543954616-be267def7835, 1453728013993-6d66e9c9123a, 1579348993795-2832fb0b453a, 1762314908181-42bbf3793da2, 1664817486438-2e802ad6ac5a, 1500051638674-ff996a0ec29e, 1545844568-98bb15133ec0, 1686604870397-d7e56c12b71c, 1746973486619-11183ddb1620.
- **Przebudowa według PDF klientki (grudzień 2026):** menu po lewej, slider na stronie głównej, 5 galerii portfolio, cennik w 3 kolumnach z voucherami, FAQ pod regulaminem, formularz z nazwiskiem, blog, nowa strona O mnie. Zrezygnowano z: górnego paska komunikatów, sekcji Instagram, osobnych stron Oferta / Opinie / FAQ / Bony / Aktualności (zastąpione przekierowaniami), kropek nawigacji i widoku pełnoekranowego.
- **Do potwierdzenia — opinie:** trzy opinie (Monika W., Ania i Jakub, Teresa M.) przepisałem z PDF klientki; potwierdź, że są prawdziwe i że autorzy zgodzili się na publikację.
- **Zdjęcie na „O mnie”** to zdjęcie zastępcze z banku — podmień je portretem Natalii (panel → O mnie).
- **Treści wymyślone przeze mnie (propozycje do akceptacji): teksty SEO pod galeriami (5 kategorii), 3 wpisy startowe bloga, linie szczegółów pakietów, tekst sekcji Vouchery, tekst „O mnie”, dodatkowe pytania FAQ (albumy/odbitki, przygotowanie do sesji),** ceny i zawartość pakietów (Chwila 350 zł / 1 h / 20 zdjęć, Pamiątka 550 zł / 1,5 h / 40 zdjęć, Opowieść 950 zł / 3 h / 80 zdjęć), opisy rodzajów sesji, odpowiedzi FAQ 2, 4, 6, 7, 8, 10 (flagi `ok:false` — nie trafiają do danych strukturalnych, dopóki klientka ich nie zatwierdzi), zasady vouchera (6 miesięcy), zasady dojazdu (20 km wliczone, potem 1,50 zł/km) oraz szkic regulaminu (zadatek 30%, zmiana terminu 48 h, prawa autorskie). To nie są ustalenia klientki — trzeba je zatwierdzić albo zmienić w panelu.
- **Regulamin:** poprzednia strona nie była dostępna → własny szkic (patrz wyżej).
- **Hasło strony** (slogan): klientka nie ma — propozycja „Każda chwila ma swoje piękno” oznaczona `[HASŁO DO PODMIANY]`.
- Adres i NIP administratora (polityka prywatności) zostają jako `[DO UZUPEŁNIENIA]` — tych danych nie wymyślam.
- **Rozbieżność w regulaminie klientki:** wybór zdjęć 5 dni i odbiór do 30 dni, a w tekście oferty „po 2 tygodniach” — ustal jedną wersję.
- Wersja językowa: tylko PL (przełącznik pojawia się dopiero po włączeniu drugiego języka).

## 5. Lista kontrolna SEO

✅ unikalny title (≤60) i description (140–160) na każdej stronie · ✅ canonical, Open Graph, Twitter Card · ✅ JSON-LD: ProfessionalService, WebSite, WebPage, BreadcrumbList, FAQPage (warunkowo) · ✅ sitemap.xml, robots.txt, 404 · ✅ favicony, manifest, theme-color · ✅ `lang="pl"`, jedno H1 na stronę · ✅ alt, width/height, lazy · ✅ lokalne czcionki · ✅ SSR zmian z panelu
⏳ domena i `firma.domena` · ⏳ prawdziwe zdjęcia i alt-y · ⏳ uzupełnienie `[DO UZUPEŁNIENIA]` · ⏳ Google Search Console · ⏳ GA4 (zakomentowany w szablonie; włączać razem z banerem zgody) · ⏳ wizytówka Google (Profil Firmy) · ⏳ prawdziwe opinie · ⏳ przegląd prawnika (polityka, regulamin)

### Search Console — krok po kroku
1. search.google.com/search-console → *Dodaj usługę* → *Prefiks adresu URL* → `https://twojadomena.pl/`.
2. Weryfikacja: tag HTML — w `szablony/strona.html` odkomentuj linię `google-site-verification` i wklej swój kod, potem `node narzedzia/zbuduj.mjs` i wdróż (alternatywnie: weryfikacja przez DNS w Cloudflare).
3. *Mapy witryn* → wpisz `sitemap.xml` → Wyślij.
4. *Sprawdzanie adresu URL* → strona główna → *Poproś o zindeksowanie*.

## 6. Propozycje dodatkowe

Wersja EN/DE (blisko granicy to realny rynek), prawdziwe opinie z Google, regularne wpisy na blogu (np. „Co ubrać na sesję”), podstrony lokalne (Rzeszów, Przeworsk, Leżajsk), prawnik do polityki i regulaminu.

## 7. Kolorystyka

Paleta zgodna z życzeniem klientki — stonowana, neutralna: złamana biel `#F5F4F1`, jasny szary `#E7E6E3` / linie `#D2D1CD`, grafit `#5C5B58` (tekst pomocniczy), czerń `#161616`. Akcent to ciemny grafit `#2E2E2C`; zdjęcia z banku są dodatkowo odsycone, żeby nie wprowadzać kolorów. Zmienne kolorów: `szablony/krytyczny.css` (`:root`), po zmianie `node narzedzia/zbuduj.mjs`.
