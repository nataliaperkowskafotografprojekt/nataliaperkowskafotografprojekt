/* Opis podstron panelu (schemat). Panel pokazuje wyłącznie sekcje, które są na stronie. */
(function () {
  var BG = function (p, l) { return { t: 'bg', p: p, l: l || 'Tło sekcji' }; };
  var X = function (p, l, t, o) { var f = { p: p, l: l, t: t || 'text' }; if (o) for (var k in o) f[k] = o[k]; return f; };
  var AREA = function (p, l, o) { return X(p, l, 'area', o); };
  var today = function () { return new Date().toISOString().slice(0, 10); };
  var plus = function (n) { var d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
  var slug = function (s) { return String(s || '').toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'sekcja'; };
  var IMGALT = function (img, alt, on) { var a = [X(img, 'Zdjęcie', 'img'), X(alt, 'Opis zdjęcia (alt) — co przedstawia, dla czytników ekranu i Google', 'text', { max: 140 })]; if (on) a.push(X(on, 'Pokazuj to zdjęcie na stronie', 'check', { def: true })); return a; };
  var FMT = 'Formatowanie: *kursywa*, **pogrubienie**, pusta linia = nowy akapit. Wiersz zaczynający się od „# ” to nagłówek sekcji, od „## ” — śródtytuł, a wiersz „---” daje cienką linię.';

  var PFN = [['pf-dzieci-rodzina', 'Dzieci / Rodzina'], ['pf-kobieta', 'Kobieta'], ['pf-pary', 'Pary'], ['pf-ciaza', 'Ciąża'], ['pf-lifestyle', 'Lifestyle']];
  var pages = {
    blog: {
      t: 'Blog', d: 'Wpisy bloga. Każdy ma własny adres (/blog/tytul/) i trafia do mapy strony dla Google. Ustaw datę „Pokazuj od”, aby wpis pojawił się sam w wybranym dniu.', page: 'blog',
      blocks: [{ t: 'Nagłówek podstrony', sec: 'start', fields: [X('strony.blog.tlo.h1', 'Nagłówek (H1)'), AREA('strony.blog.tlo.wstep', 'Krótkie wprowadzenie', { rows: 2 })] }, {
        t: 'Wpisy', sec: 'start', lists: [{
          p: 'strony.blog.wpisy', l: 'Wpisy bloga', add: '+ Dodaj wpis', name: 'wpis', title: 'tytul', thumb: 'img', status: true, newTop: true,
          make: function () { return { tytul: '', slug: '', skrot: '', tresc: '', data: today(), od: today(), wstrzymaj: false, img: '', alt: '', imgOn: true }; }, req: ['tytul', 'tresc'],
          before: function (it, all) { if (!it.slug) { var b = slug(it.tytul), id = b, n = 2; while (all.some(function (x) { return x !== it && x.slug === id; })) id = b + '-' + n++; it.slug = id; } },
          fields: [X('tytul', 'Tytuł', 'text', { req: 1 }), AREA('skrot', 'Krótki opis na liście i w Google (1–2 zdania)', { rows: 2, max: 170 }), AREA('tresc', 'Treść wpisu', { hint: FMT, req: 1, rows: 14 }), X('data', 'Data wpisu', 'date'), X('od', 'Opublikuj od (data)', 'date'), X('wstrzymaj', 'Wstrzymaj (ukryj na stronie)', 'check')].concat(IMGALT('img', 'alt', 'imgOn'))
        }]
      }]
    },
    cennik: {
      t: 'Cennik', d: 'Tekst wstępny, trzy pakiety i sekcja voucherów.', page: 'cennik',
      blocks: [
        { t: 'Oferta fotograficzna (tekst wstępny)', sec: 'start', fields: [X('strony.cennik.tlo.h1', 'Nagłówek (H1)'), AREA('strony.cennik.tlo.tekst', 'Tekst', { rows: 7, hint: FMT })] },
        {
          t: 'Dostępne pakiety', sec: 'pakiety', fields: [X('strony.cennik.pakiety.h2', 'Tytuł sekcji'), X('strony.cennik.pakiety.btn', 'Tekst przycisku pod pakietem'), AREA('strony.cennik.uwaga', 'Uwaga pod pakietami', { rows: 2 })], lists: [{
            p: 'pakiety', l: 'Pakiety', add: '+ Dodaj pakiet', name: 'pakiet', title: 'nazwa', thumb: 'img', hide: 'widoczna', sumf: ['cena'],
            make: function () { return { nazwa: '', szczegoly: '', cena: '[DO UZUPEŁNIENIA]', img: '', alt: '', imgOn: true, widoczna: true }; }, req: ['nazwa'],
            fields: [X('nazwa', 'Nazwa pakietu', 'text', { req: 1 }), AREA('szczegoly', 'Szczegóły (każda linia osobno; pusta linia = odstęp; **pogrubienie**)', { rows: 7 }), X('cena', 'Cena (np. 450 zł)'), X('widoczna', 'Pokazuj pakiet na stronie', 'check')].concat(IMGALT('img', 'alt', 'imgOn'))
          }]
        },
        { t: 'Vouchery', sec: 'vouchery', fields: [X('strony.cennik.vouchery.h2', 'Tytuł'), AREA('strony.cennik.vouchery.tekst', 'Tekst', { rows: 6, hint: FMT }), X('strony.cennik.vouchery.btn', 'Tekst przycisku')].concat(IMGALT('strony.cennik.vouchery.img', 'strony.cennik.vouchery.alt', 'strony.cennik.vouchery.imgOn')), lists: [{ p: 'strony.cennik.vouchery.przyklady', l: 'Przykładowe vouchery', add: '+ Dodaj voucher', name: 'voucher', title: 'nazwa', hide: 'widoczna', sumf: ['cena'], make: function () { return { nazwa: '', opis: '', cena: '', widoczna: true }; }, req: ['nazwa'], fields: [X('nazwa', 'Nazwa vouchera', 'text', { req: 1 }), AREA('opis', 'Krótki opis', { rows: 4 }), X('cena', 'Wartość (np. 350 zł)'), X('widoczna', 'Pokazuj na stronie', 'check')] }] }
      ]
    },
    home: {
      t: 'Strona główna', d: 'Duży slider ze zdjęciami, sekcja „Dlaczego warto?” oraz opinie.', page: 'home',
      blocks: [
        {
          t: 'Slider ze zdjęciami', sec: 'start', fields: [X('strony.home.slider.h1', 'Nagłówek na zdjęciu (H1)'), X('strony.home.slider.podpis', 'Podpis pod nagłówkiem'), X('strony.home.slider.auto', 'Zmieniaj zdjęcia automatycznie', 'check'), X('strony.home.slider.sek', 'Co ile sekund (3–15)', 'number')], lists: [{
            p: 'strony.home.slider.zdjecia', l: 'Zdjęcia w sliderze', add: '+ Dodaj zdjęcie', name: 'zdjęcie', title: 'alt', thumb: 'img', hide: 'widoczna',
            make: function () { return { img: '', alt: '', widoczna: true }; }, req: ['img'], fields: IMGALT('img', 'alt').map(function (f) { if (f.t === 'img') f.req = 1; return f; }).concat([X('widoczna', 'Pokazuj na stronie', 'check')])
          }], note: 'Zalecane ok. 6 zdjęć poziomych (min. 1600 px szerokości). Na telefonie slider można przesuwać palcem.'
        },
        {
          t: 'Dlaczego warto?', sec: 'dlaczego-warto', fields: [X('strony.home.dlaczego.h2', 'Tytuł sekcji')], lists: [{
            p: 'strony.home.dlaczego.elementy', l: 'Kolumny', add: '+ Dodaj kolumnę', name: 'kolumnę', title: 'tytul', make: function () { return { tytul: '', tekst: '' }; }, req: ['tytul', 'tekst'],
            fields: [X('tytul', 'Tytuł', 'text', { req: 1 }), AREA('tekst', 'Opis', { req: 1, rows: 6 })]
          }]
        }
      ]
    },
    instagram: {
      t: 'Instagram na stronie głównej', d: 'Pasek ze zdjęciami i przyciskiem do Twojego profilu na Instagramie (adres profilu ustawisz w Danych firmy).', page: 'home',
      blocks: [{
        t: 'Pasek Instagram', sec: 'instagram', fields: [X('strony.home.instagram.on', 'Pokazuj pasek na stronie głównej', 'check'), X('strony.home.instagram.h2', 'Tytuł sekcji'), X('strony.home.instagram.btn', 'Tekst przycisku (puste = „Instagram @nazwa”)')], lists: [{
          p: 'strony.home.instagram.zdjecia', l: 'Zdjęcia w pasku', add: '+ Dodaj zdjęcie', name: 'zdjęcie', title: 'alt', thumb: 'img', hide: 'widoczna',
          make: function () { return { img: '', alt: '', widoczna: true }; }, req: ['img'], fields: IMGALT('img', 'alt').map(function (f) { if (f.t === 'img') f.req = 1; return f; }).concat([X('widoczna', 'Pokazuj na stronie', 'check')])
        }], note: 'Zalecane 6 zdjęć (kwadratowych lub poziomych). Zdjęcia są tylko ozdobą — przycisk prowadzi na Instagram. Nie pobieramy ich automatycznie z Instagrama (wymagałoby to tokenu Meta i zgody RODO).'
      }]
    },
    opinie: {
      t: 'Opinie klientów', d: 'Opinie z karuzeli na stronie głównej. Dodawaj wyłącznie prawdziwe opinie za zgodą autorów.', page: 'home',
      blocks: [{ t: 'Opinie', sec: 'opinie', fields: [X('strony.home.opinie.h2', 'Tytuł sekcji'), X('strony.home.opinie.linkGoogle', 'Link do opinii w Google (opcjonalnie)', 'url')], lists: [{
        p: 'strony.home.opinie.lista', l: 'Opinie', add: '+ Dodaj opinię', name: 'opinię', title: 'autor', hide: 'widoczna', sumf: ['usluga'], make: function () { return { autor: '', usluga: '', ocena: 5, tresc: '', widoczna: true }; }, req: ['autor', 'tresc'],
        fields: [X('autor', 'Autor (np. imię)', 'text', { req: 1 }), X('usluga', 'Rodzaj sesji (opcjonalnie)'), AREA('tresc', 'Treść opinii', { req: 1, rows: 5 }), X('widoczna', 'Pokazuj na stronie', 'check')]
      }] }]
    },
    'o-mnie': {
      t: 'O mnie', d: 'Zdjęcie po lewej, tekst po prawej.', page: 'o-mnie',
      blocks: [{ t: 'Kilka słów o mnie', sec: 'start', fields: [X('strony.o-mnie.h1', 'Nagłówek (H1)'), X('strony.o-mnie.cytat', 'Cytat (kursywą pod nagłówkiem)'), AREA('strony.o-mnie.tekst', 'Tekst', { rows: 12, hint: FMT })].concat(IMGALT('strony.o-mnie.img', 'strony.o-mnie.alt', 'strony.o-mnie.imgOn')) }]
    },
    portfolio: {
      t: 'Portfolio — strona przeglądowa', d: 'Strona z kafelkami pięciu kategorii. Zdjęcia i teksty edytujesz w poszczególnych kategoriach (menu po lewej).', page: 'portfolio',
      blocks: [{ t: 'Nagłówek podstrony', sec: 'start', fields: [X('strony.portfolio.tlo.h1', 'Nagłówek (H1)'), AREA('strony.portfolio.tlo.wstep', 'Wprowadzenie', { rows: 2 })] },
        { t: 'Tekst pod kafelkami', sec: 'start', fields: [AREA('strony.portfolio.tlo.tekst', 'Tekst pod kafelkami kategorii', { rows: 6 })], note: 'Wyświetla się pod kafelkami z podkategoriami. Zostaw puste, aby go ukryć.' },
        { t: 'Szerokość kafelków kategorii', sec: 'start', fields: [X('strony.portfolio.tlo.szer', 'Szerokość strefy z kafelkami (% szerokości strony)', 'range', { min: 40, max: 100, step: 2, unit: '%' })], note: 'Im więcej, tym większe kafelki. 100% = od krawędzi do krawędzi treści.' }]
    },
    regulamin: {
      t: 'Regulamin', d: 'Regulamin sesji zdjęciowej. Śródtytuł: wiersz zaczynający się od „## ”.', page: 'regulamin',
      blocks: [{ t: 'Treść regulaminu', sec: 'start', fields: [X('strony.regulamin.tlo.h1', 'Nagłówek (H1)'), AREA('strony.regulamin.tekst', 'Treść regulaminu', { rows: 20, hint: FMT }), X('strony.regulamin.aktualizacja', 'Data ostatniej aktualizacji (opcjonalnie)')] }]
    },
    faq: {
      t: 'FAQ (pod regulaminem)', d: 'Pytania i odpowiedzi rozwijane po kliknięciu „+”. Zaznacz „Odpowiedź potwierdzona”, gdy tekst jest ostateczny — tylko takie trafią do danych strukturalnych dla Google.', page: 'regulamin',
      blocks: [{ t: 'Pytania i odpowiedzi', sec: 'faq', fields: [X('strony.regulamin.faq.h2', 'Tytuł sekcji')], lists: [{
        p: 'strony.regulamin.faq.pytania', l: 'Pytania', add: '+ Dodaj pytanie', name: 'pytanie', title: 'q', hide: 'widoczna', make: function () { return { q: '', a: '', ok: false, widoczna: true }; }, req: ['q', 'a'],
        fields: [X('q', 'Pytanie', 'text', { req: 1 }), AREA('a', 'Odpowiedź', { req: 1, rows: 6, hint: FMT }), X('ok', 'Odpowiedź potwierdzona (uwzględnij w danych strukturalnych FAQPage)', 'check'), X('widoczna', 'Pokazuj na stronie', 'check')]
      }] }]
    },
    kontakt: {
      t: 'Kontakt i formularz', d: 'Tekst nad formularzem i dane kontaktowe. Zmiana telefonu lub e-maila aktualizuje stopkę, przyciski i dane dla Google. Wiadomości z formularza trafiają na adres e-mail poniżej.', page: 'kontakt',
      blocks: [
        { t: 'Tekst na górze', sec: 'start', fields: [X('strony.kontakt.tlo.h1', 'Nagłówek (H1)'), AREA('strony.kontakt.tlo.tekst', 'Tekst', { rows: 6, hint: FMT })] },
        { t: 'Dane kontaktowe', sec: 'start', fields: [X('firma.tel', 'Telefon (format +48600100200, bez spacji)', 'text', { pattern: '^\\+?\\d{9,15}$' }), X('firma.telTxt', 'Telefon — jak wyświetlać (np. +48 600 100 200)'), X('firma.email', 'E-mail (tu trafiają też wiadomości z formularza)', 'email'), X('firma.ig', 'Instagram — link', 'url'), X('firma.igNazwa', 'Instagram — nazwa (np. @nazwa)'), X('firma.fb', 'Facebook — link', 'url'), X('firma.gbp', 'Profil Firmy w Google — link (opcjonalnie)', 'url'), X('firma.miasto', 'Miasto'), AREA('firma.obszar', 'Obszar działania', { rows: 2 }), X('firma.mapaZapytanie', 'Miejsce na mapie Google (np. samo miasto)')] },
        { t: 'Informacja RODO pod formularzem', sec: 'formularz', fields: [AREA('rodo.klauzula', 'Treść klauzuli informacyjnej', { rows: 8, hint: 'Znaczniki {administrator}, {adres}, {nip} zastępowane są danymi z „Dane firmy i RODO”.' })] }
      ]
    },
    napisy: {
      t: 'Napisy i przyciski', d: 'Teksty przycisków i podpisów, które powtarzają się na całej stronie.', page: 'kontakt',
      blocks: [
        { t: 'Przyciski w treści', sec: 'start', fields: [X('teksty.cta_termin', 'Przycisk „Zapytaj o termin”'), X('teksty.cta_cennik', 'Przycisk „Zobacz cennik”'), X('teksty.cta_portfolio', 'Przycisk „Zobacz portfolio”'), X('teksty.vouch_btn', 'Przycisk przy voucherach'), X('teksty.faq_cta', 'Przycisk pod FAQ'), X('teksty.blog_czytaj', 'Blog: „Czytaj dalej”'), X('teksty.blog_wszystkie', 'Blog: link „wszystkie wpisy”'), X('teksty.blog_cta', 'Blog: przycisk pod wpisem'), X('teksty.blog_wiecej', 'Blog: przycisk „Więcej wpisów”')] },
        { t: 'Formularz kontaktowy', sec: 'formularz', fields: [X('teksty.f_imie', 'Pole: Imię'), X('teksty.f_nazwisko', 'Pole: Nazwisko'), X('teksty.f_email', 'Pole: E-mail'), X('teksty.f_wiadomosc', 'Pole: Wiadomość'), X('teksty.f_wyslij', 'Przycisk wysyłania')] },
        { t: 'Telefon i menu', sec: 'start', fields: [X('teksty.mbar_dzwon', 'Pasek na telefonie: „Zadzwoń”'), X('teksty.mbar_napisz', 'Pasek na telefonie: „Napisz”'), X('teksty.menu_label', 'Przycisk menu na telefonie')] }
      ]
    },
    wyglad: {
      t: 'Logo i wygląd', d: 'Logo klientki oraz efekty strony.', page: 'home',
      blocks: [
        { t: 'Logo', sec: 'start', note: 'Logo bez przerysowywania. Logo w menu bocznym (jasne tło) to wersja ciemna. Najlepiej plik PNG z przezroczystym tłem, min. 600 px szerokości.', fields: [X('firma.logoCiemne', 'Logo — wersja ciemna (menu boczne, panel)', 'img'), X('firma.logoJasne', 'Logo — wersja jasna (na ciemne tło, rezerwowa)', 'img')] },
        { t: 'Logo', sec: 'start', fields: [X('wyglad.logoSzer', 'Wielkość logo nad menu', 'range', { min: 100, max: 320, step: 10, unit: 'px' })], note: 'Menu po lewej dopasowuje swoją szerokość do wielkości logo. Na telefonie logo skaluje się proporcjonalnie.' },
        { t: 'Galerie portfolio', sec: 'start', fields: [X('wyglad.galKol', 'Maksymalna liczba zdjęć w rzędzie (komputer)', 'range', { min: 2, max: 5, step: 1, unit: '' })], note: 'Zdjęcia w galeriach układają się w tyle kolumn, jeden rząd pod drugim — na każdym monitorze tak samo. Domyślnie 5 w rzędzie; na mniejszych ekranach liczba kolumn zmniejsza się automatycznie (laptop 4, tablet 3, telefon 2).' },
        { t: 'Kolory tła', sec: 'start', fields: [X('wyglad.tloMenu', 'Tło menu po lewej (domyślnie białe)', 'color'), X('wyglad.tloTresc', 'Tło treści strony po prawej', 'color'), X('wyglad.tloPanele', 'Tło paneli: galerie, opinie, formularz', 'color')], note: 'Gdy wybierzesz ciemne tło, kolor tekstu zmienia się automatycznie na jasny. Domyślnie: menu #FFFFFF, treść #F5F4F1, panele #E7E6E3.' },
        { t: 'Czcionki całej strony', sec: 'start', fields: [X('wyglad.fontH', 'Czcionka nagłówków i cytatów', 'sel', { opts: [['', 'Domyślna (jak w projekcie)'], ['cormorantn', 'Cormorant'], ['playfair', 'Playfair Display'], ['bodoni', 'Bodoni Moda'], ['cormorant', 'Cormorant Garamond'], ['inter', 'Inter'], ['lora', 'Lora'], ['montserrat', 'Montserrat'], ['georgia', 'Georgia']] }), X('wyglad.fontB', 'Czcionka tekstów, menu i przycisków', 'sel', { opts: [['', 'Domyślna (jak w projekcie)'], ['cormorantn', 'Cormorant'], ['playfair', 'Playfair Display'], ['bodoni', 'Bodoni Moda'], ['cormorant', 'Cormorant Garamond'], ['inter', 'Inter'], ['lora', 'Lora'], ['montserrat', 'Montserrat'], ['georgia', 'Georgia']] })], note: 'Dotyczy całej strony. Pojedyncze fragmenty tekstu zmienisz w edytorze (lista czcionek nad polem). Wszystkie czcionki są hostowane na Twojej stronie (bez Google Fonts).' },
        { t: 'Efekty', sec: 'start', fields: [X('wyglad.animacje', 'Animacje przy przewijaniu (włącz / wyłącz)', 'check')], note: 'Przejścia między podstronami (efekt migawki) wyłączają się automatycznie u osób z ustawieniem „ogranicz ruch”.' }
      ]
    },
      dane: {
        t: 'Dane firmy i RODO', d: 'Dane administratora i klauzula informacyjna pod formularzem. Wpisz brakujące dane: adres i NIP.', page: 'kontakt',
        blocks: [
          { t: 'Firma', sec: 'start', fields: [X('firma.nazwa', 'Nazwa firmy'), X('firma.osoba', 'Imię i nazwisko'), X('firma.specjalizacja', 'Specjalizacja'), X('firma.region', 'Województwo / region'), AREA('firma.opisKrotki', 'Krótki opis firmy (Google)', { rows: 2 }), X('domena', 'Adres strony (https://domena.pl)', 'url'), X('stopka.autor', 'Stopka: podpis autora strony'), X('stopka.autorUrl', 'Stopka: link autora strony', 'url'), X('stopka.logo', 'Stopka: adres logo autora (np. /assets/img/logo-stronyaiwroclaw.png)', 'url')] },
          { t: 'Administrator danych (RODO)', sec: 'formularz', fields: [AREA('rodo.administrator', 'Administrator danych', { rows: 2 }), X('rodo.adres', 'Adres administratora'), X('rodo.nip', 'NIP'), AREA('rodo.klauzula', 'Treść klauzuli informacyjnej pod formularzem', { rows: 10, hint: 'Znaczniki {administrator}, {adres}, {nip} zastępowane są danymi powyżej. Nie dodawaj obowiązkowej zgody — wysłanie zapytania jej nie wymaga.' }), AREA('strony.polityka.dodatek', 'Dodatkowy tekst na końcu Polityki prywatności (opcjonalnie)', { rows: 4 })] }
        ]
      },
      piksel: {
        t: 'Piksel Facebooka i integracje', d: 'Piksel Meta ładuje się wyłącznie po zgodzie odwiedzającego z banera cookies.', page: 'home',
        blocks: [
          { t: 'Piksel Facebooka (Meta)', sec: 'start', fields: [X('integracje.fbPixelId', 'ID Piksela (15–16 cyfr)', 'text', { pattern: '^\\d{15,16}$', ph: 'np. 123456789012345', hint: 'Znajdziesz go w Meta Events Manager → Źródła danych → Twój Piksel → Ustawienia. Puste = Piksel wyłączony, baner cookies się nie pojawia.' }), X('integracje.fbPixelWlaczony', 'Piksel włączony', 'check'), X('integracje.fbWeryfikacjaDomeny', 'Kod weryfikacji domeny Meta (opcjonalnie)', 'text', { hint: 'Sama wartość meta „facebook-domain-verification” z Business Managera.' })], custom: 'pikselInfo' },
          { t: 'Antyspam formularza (Cloudflare Turnstile)', sec: 'formularz', fields: [X('integracje.turnstileSiteKey', 'Klucz witryny Turnstile (opcjonalnie)', 'text', { hint: 'Sekret ustaw na serwerze jako TURNSTILE_SECRET. Bez klucza działa pole-pułapka i limit wysyłek.' })] }
        ]
      }
  };
  function pfSchema(key, name) {
    var c = [key, name];
    return {
      t: 'Portfolio: ' + c[1], d: 'Galeria (5 kolumn) i tekst SEO pod zdjęciami. Zdjęcia najlepiej w pionie (proporcje 2:3).', page: c[0],
      blocks: [
        { t: 'Kategoria', sec: 'start', fields: [X('strony.' + c[0] + '.on', 'Pokazuj tę kategorię na stronie i w menu', 'check', { def: true })], custom: 'pfAkcje' },
        { t: 'Nagłówek i nazwa w menu', sec: 'start', fields: [X('strony.' + c[0] + '.h1', 'Nagłówek (H1)'), X('strony.' + c[0] + '.menu', 'Nazwa w menu i na kafelku')] },
        { t: 'Wyniki w Google', sec: 'start', fields: [X('strony.' + c[0] + '.seo.title', 'Tytuł strony (title, do ok. 60 znaków)', 'text', { max: 70 }), X('strony.' + c[0] + '.seo.desc', 'Opis (140–160 znaków)', 'area', { rows: 3, max: 200 })] },
        { t: 'Zdjęcia w galerii', sec: 'start', lists: [{
          p: 'strony.' + c[0] + '.zdjecia', l: 'Zdjęcia', add: '+ Dodaj zdjęcie', name: 'zdjęcie', title: 'alt', thumb: 'img', hide: 'widoczna',
          make: function () { return { img: '', alt: '', widoczna: true }; }, req: ['img'], fields: IMGALT('img', 'alt').map(function (f) { if (f.t === 'img') f.req = 1; return f; }).concat([X('widoczna', 'Pokazuj na stronie', 'check')])
        }] },
        { t: 'Tekst SEO pod galerią', sec: 'tekst', fields: [AREA('strony.' + c[0] + '.tekst', 'Tekst', { rows: 22, hint: FMT })], note: 'Dobry tekst: nagłówek sekcji „# …” z nazwą usługi i miejscowością, śródtytuły „## …”, cienka linia „---”, a niżej opisy miejsc (Łańcut, Rzeszów, Przeworsk, Leżajsk).' }
      ]
    };
  }
  PFN.forEach(function (c) { pages[c[0]] = pfSchema(c[0], c[1]); });
  pages.home.blocks.push(pages.opinie.blocks[0]);
  window.NP_SCHEMA = {
    nav: [
      { g: 'Przegląd', items: [['pulpit', 'Pulpit']] },
      { g: 'Strona główna', items: [['home', 'Slider i „Dlaczego warto?”'], ['opinie', 'Opinie'], ['instagram', 'Instagram']] },
      { g: 'Portfolio', items: [['portfolio', 'Strona przeglądowa'], ['kategorie', 'Kategorie (dodaj / usuń)']] },
      { g: 'Oferta', items: [['cennik', 'Cennik i vouchery'], ['regulamin', 'Regulamin'], ['faq', 'FAQ']] },
      { g: 'Pozostałe strony', items: [['kontakt', 'Kontakt i formularz'], ['blog', 'Blog'], ['o-mnie', 'O mnie']] },
      { g: 'Wygląd strony', items: [['wyglad', 'Logo, kolory, tła'], ['napisy', 'Napisy i przyciski'], ['sekcje', 'Menu strony']], fold: 1 },
      { g: 'SEO i marketing', items: [['seo', 'SEO (tytuły i opisy)'], ['piksel', 'Piksel Facebooka'], ['jezyki', 'Wersje językowe']], fold: 1 },
      { g: 'Firma i konto', items: [['dane', 'Dane firmy i RODO'], ['haslo', 'Zmiana hasła'], ['kopia', 'Kopia zapasowa']], fold: 1 }
    ],
    pages: pages,
    pfSchema: pfSchema,
    slug: slug, today: today, plus: plus
  };
})();
