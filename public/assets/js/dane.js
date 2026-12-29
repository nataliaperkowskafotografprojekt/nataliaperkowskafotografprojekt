/* DANE POCZĄTKOWE strony — jedyne źródło treści (state). Panel nadpisuje je zapisem z KV.
   Format UMD: działa w przeglądarce (window.NP_DANE), w buildzie i w Cloudflare Functions.
   Brakujące informacje: [DO UZUPEŁNIENIA] / [DO POTWIERDZENIA PRZEZ KLIENTA]. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.NP_DANE = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  var IMG = '/assets/img/';
  function Z(plik, alt) { return { img: IMG + plik + '.webp', alt: alt, widoczna: true }; }

  return {
    _cms: 'np-fotografia',
    wersja: 2,
    domena: 'https://nataliaperkowska.pl', // proponowana domena z briefu (jeszcze niezakupiona) — zmiana tylko tutaj lub w panelu

    firma: {
      nazwa: 'Natalia Perkowska Fotografia',
      // logo dostarczone przez klientkę (bez przerysowywania; warianty tylko zmieniają kolor/tło)
      logoJasne: '/assets/img/logo-natalia-perkowska-jasne.png',   // na ciemnym tle
      logoCiemne: '/assets/img/logo-natalia-perkowska-ciemne.png', // na jasnym tle (menu boczne, panel)
      logoPelne: '/assets/img/logo-natalia-perkowska-oryginal.jpg', // oryginał (dane strukturalne)
      osoba: 'Natalia Perkowska',
      specjalizacja: 'Fotograf lifestylowy',
      miasto: 'Łańcut',
      region: 'Podkarpackie',
      obszar: 'Rzeszów, Łańcut, Przeworsk, Leżajsk i okolice (dojazd do klienta w promieniu do 50 km)',
      miejscowosci: ['Łańcut', 'Rzeszów', 'Przeworsk', 'Leżajsk'],
      tel: '+48607099822',
      telTxt: '+48 607 099 822',
      email: 'nat.perkowska@gmail.com',
      ig: 'https://www.instagram.com/zaczarowane_sesje/',
      igNazwa: '@zaczarowane_sesje',
      fb: 'https://www.facebook.com/zaczarowanesesje',
      gbp: '', // link do Profilu Firmy w Google [LINK DO UZUPEŁNIENIA]
      mapaZapytanie: 'Łańcut',
      opisKrotki: 'Sesje zdjęciowe dla kobiet, par i rodzin z dziećmi — naturalne, ciepłe, reporterskie.'
    },

    rodo: {
      administrator: 'Natalia Perkowska, prowadząca działalność pod firmą Natalia Perkowska Fotografia',
      adres: '[DANE ADMINISTRATORA DO UZUPEŁNIENIA — adres]',
      nip: '[DANE ADMINISTRATORA DO UZUPEŁNIENIA — NIP]',
      klauzula:
        'Administratorem Twoich danych osobowych jest {administrator}, {adres}, NIP: {nip}. ' +
        'Dane z formularza (imię, nazwisko, e-mail i treść wiadomości) przetwarzamy w celu odpowiedzi na Twoje zapytanie i przygotowania oferty (art. 6 ust. 1 lit. b RODO — działania przed zawarciem umowy; w pozostałym zakresie lit. f — prawnie uzasadniony interes: odpowiedź na wiadomość). ' +
        'Dane przechowujemy do zakończenia korespondencji, najdłużej 12 miesięcy; jeśli zostanie zawarta umowa — przez okres wynikający z przepisów. ' +
        'Odbiorcami danych są dostawcy hostingu (Cloudflare) i poczty elektronicznej. ' +
        'Masz prawo dostępu do danych, ich sprostowania, usunięcia, ograniczenia przetwarzania, sprzeciwu, przenoszenia oraz wniesienia skargi do Prezesa UODO. ' +
        'Podanie danych jest dobrowolne, ale niezbędne, by odpowiedzieć na zapytanie. Wysłanie formularza nie wymaga zgody.'
    },

    integracje: {
      fbPixelId: '',            // ID Piksela Facebooka (15–16 cyfr) — wpisuje się w panelu: Ustawienia → Piksel Facebooka
      fbPixelWlaczony: true,    // wyłącznik awaryjny; Piksel i tak ładuje się dopiero po zgodzie z banera
      fbWeryfikacjaDomeny: '',  // kod z meta facebook-domain-verification (opcjonalnie)
      turnstileSiteKey: ''      // klucz witryny Cloudflare Turnstile (antyspam) — opcjonalnie
    },

    wyglad: { animacje: true, logoSzer: 200, galKol: 5, tloMenu: '#FFFFFF', tloTresc: '#F5F4F1', tloPanele: '#E7E6E3', fontH: '', fontB: '' },

    jezyki: [{ kod: 'pl', nazwa: 'Polski', on: true }],

    // Menu boczne (kolejność jak na liście). „Portfolio” ma rozwijaną listę pięciu kategorii (nazwy: strony.pf-*.menu).
    menu: [
      { k: 'home', e: 'Home', on: true },
      { k: 'portfolio', e: 'Portfolio', on: true },
      { k: 'cennik', e: 'Cennik', on: true },
      { k: 'regulamin', e: 'Regulamin', on: true },
      { k: 'kontakt', e: 'Kontakt', on: true },
      { k: 'blog', e: 'Blog', on: true },
      { k: 'o-mnie', e: 'O mnie', on: true }
    ],

    styl: {},
    portfolioKat: ['pf-dzieci-rodzina', 'pf-kobieta', 'pf-pary', 'pf-ciaza', 'pf-lifestyle'],
    teksty: {
      cta_termin: 'Zapytaj o termin', cta_cennik: 'Zobacz cennik', cta_portfolio: 'Zobacz portfolio', vouch_btn: 'Zapytaj o voucher',
      faq_cta: 'Nie znalazłaś odpowiedzi? Zapytaj mnie', blog_czytaj: 'Czytaj dalej', blog_wszystkie: '← Wszystkie wpisy', blog_cta: 'Zapytaj o termin sesji', blog_wiecej: 'Więcej wpisów',
      f_imie: 'Imię', f_nazwisko: 'Nazwisko', f_email: 'E-mail', f_wiadomosc: 'Wiadomość', f_wyslij: 'Wyślij', mbar_dzwon: 'Zadzwoń', mbar_napisz: 'Napisz', menu_label: 'Menu'
    },
    stopka: { haslo: 'Każda chwila ma swoje piękno.', autor: 'Strona wykonana przez Strony AI Wrocław (www.stronyaiwroclaw.pl)', autorUrl: 'https://www.stronyaiwroclaw.pl', logo: '/assets/img/logo-stronyaiwroclaw.png' },

    /* ---------- Pakiety (Cennik): jedna linia tekstu = jeden wiersz karty; **pogrubienie**; pusta linia = odstęp ---------- */
    pakiety: [
      { nazwa: 'Pakiet Chwila', szczegoly: '**20 zdjęć**\n**w wersji elektronicznej**\n\nczas trwania sesji: ok. 1 godzina\nwybór zdjęć w prywatnej galerii online\nzdjęcia wyretuszowane, gotowe po 2 tygodniach\ndojazd do 20 km od Łańcuta wliczony w cenę\nmożliwość dokupienia dodatkowych ujęć', cena: '350 zł', img: IMG + 'pakiet-chwila.webp', alt: 'Dziecko idące po trawie — Pakiet Chwila', widoczna: true },
      { nazwa: 'Pakiet Pamiątka', szczegoly: '**40 zdjęć**\n**w wersji elektronicznej**\n\nczas trwania sesji: ok. 1,5 godziny\nwybór zdjęć w prywatnej galerii online\nzdjęcia wyretuszowane, gotowe po 2 tygodniach\ndojazd do 20 km od Łańcuta wliczony w cenę\nmożliwość dokupienia dodatkowych ujęć', cena: '550 zł', img: IMG + 'pakiet-pamiatka.webp', alt: 'Mama z dzieckiem — Pakiet Pamiątka', widoczna: true },
      { nazwa: 'Pakiet Opowieść', szczegoly: '**80 zdjęć**\n**w wersji elektronicznej**\n\nczas trwania sesji: ok. 3 godziny\nkilka miejsc i zmiany stylizacji\nwybór zdjęć w prywatnej galerii online\nzdjęcia wyretuszowane, gotowe po 2 tygodniach\ndojazd do 20 km od Łańcuta wliczony w cenę', cena: '950 zł', img: IMG + 'pakiet-opowiesc.webp', alt: 'Dziecko wśród traw w sadzie — Pakiet Opowieść', widoczna: true }
    ],

    strony: {
      /* ======================= HOME ======================= */
      home: {
        seo: {
          title: 'Fotograf Łańcut i Rzeszów | Natalia Perkowska Fotografia',
          desc: 'Naturalne sesje lifestylowe dla kobiet, par i rodzin z dziećmi. Łańcut, Rzeszów, Przeworsk, Leżajsk. Gotowe zdjęcia po 2 tygodniach — zapytaj o termin.'
        },
        slider: {
          h1: 'Fotograf Łańcut i Rzeszów — naturalne sesje zdjęciowe',
          podpis: 'Fotograf lifestylowy · Łańcut, Rzeszów i okolice',
          auto: true, sek: 5,
          zdjecia: [
            Z('slider-1', 'Rodzice z dwójką małych dzieci spacerujący po łące'),
            Z('slider-2', 'Para przytulona na tle wzgórz w pochmurny dzień'),
            Z('slider-3', 'Dwie dziewczynki idące za rączkę polną drogą'),
            Z('slider-4', 'Mama z córką przytulone na sofie w ciepłym świetle okna'),
            Z('slider-5', 'Rodzina z dziećmi na drewnianej kładce wśród traw'),
            Z('slider-6', 'Mama bawiąca się z roześmianym synkiem na kanapie')
          ]
        },
        dlaczego: {
          h2: 'Dlaczego warto?',
          elementy: [
            { tytul: 'Personalizacja', tekst: 'Do każdej sesji podchodzę bardzo indywidualnie, gdyż usługi, które dla Was oferuję, są produktem premium. To Wy tego dnia jesteście w centrum mojej uwagi, więc pragnę, by dzień ten był pełen pozytywnych emocji, a otrzymane kadry sprawiły, że spojrzycie na siebie w sposób, który już na zawsze pozostanie w Waszej pamięci.' },
            { tytul: 'Komfortowa atmosfera', tekst: 'Podczas spotkania dbam o ciepłą atmosferę, we wszystkim pomagam oraz staram się o to, byście czuli się przy mnie jak najbardziej swobodnie. To przekłada się na naturalne i autentyczne ujęcia. Poza tym jestem osobą pełną spokoju, cierpliwości i pozytywnego nastawienia, co również sprzyja naszym relacjom.' },
            { tytul: 'Profesjonalizm', tekst: 'Podczas pracy korzystam z profesjonalnego sprzętu: aparat, obiektywy, dedykowany sprzęt komputerowy, oprogramowanie, dodatkowe akcesoria. Tutaj ważne jest każde ogniwo, którego jakość przekłada się na wygodę mojej pracy, wysoki poziom zdjęć i Wasze zadowolenie.' },
            { tytul: 'Magia postprodukcji', tekst: 'Retusz jest jednym z elementów, który wyróżnia moje prace i do którego przywiązuję wielką uwagę. To czasochłonny proces wymagający często wielu godzin spędzonych przed komputerem. Wykonuję go z wielką starannością, tak by mimo ingerencji w zdjęcia ciągle pozostawały one jak najbardziej naturalne.' }
          ]
        },
        // Opinie — treść z projektu dostarczonego przez klientkę (PDF). Klientka potwierdza, że są to prawdziwe opinie i ma zgodę autorów.
        opinie: {
          h2: 'Opinie',
          lista: [
            { autor: 'Monika W.', usluga: '', ocena: 5, tresc: 'Zdjęcia przeszły moje najśmielsze oczekiwania. Nie sądziłam, że wywołają we mnie aż takie emocje. Będę polecać Cię każdemu!', widoczna: true },
            { autor: 'Ania i Jakub', usluga: '', ocena: 5, tresc: 'Stresowaliśmy się przed sesją tym, że będzie sztywno i niezręcznie, ale Natalia szybko sobie z nami poradziła. Sympatycznie spędziliśmy czas, dużo było śmiechu i wygłupów, a zdjęcia wyszły wspaniale.', widoczna: true },
            { autor: 'Teresa M.', usluga: '', ocena: 5, tresc: 'Nie mogę się na siebie napatrzeć. Polecam sesję każdej kobiecie, a już na pewno takiej, która w siebie nie wierzy. Warto, by ktoś spojrzał na nas swoimi oczami, zwłaszcza Natalia, ma do tego dar.', widoczna: true }
          ],
          linkGoogle: ''
        },
        // Pasek Instagrama: zdjęcia poglądowe z portfolio (do podmiany w panelu); przycisk prowadzi do profilu z firma.ig
        instagram: {
          on: true,
          h2: 'Obserwuj nas na Instagramie',
          btn: '',
          zdjecia: [
            Z('pf-dzieci-rodzina-02', 'Zdjęcie z sesji rodzinnej'),
            Z('pf-kobieta-03', 'Zdjęcie z sesji kobiecej'),
            Z('pf-pary-02', 'Zdjęcie z sesji dla par'),
            Z('pf-ciaza-02', 'Zdjęcie z sesji ciążowej'),
            Z('pf-lifestyle-03', 'Zdjęcie z sesji lifestylowej'),
            Z('pf-dzieci-rodzina-05', 'Zdjęcie z sesji z dziećmi')
          ]
        }
      },

      /* ======================= PORTFOLIO — przegląd ======================= */
      portfolio: {
        seo: {
          title: 'Portfolio fotograf Łańcut | Natalia Perkowska Fotografia',
          desc: 'Portfolio sesji dzieci i rodzin, kobiet, par, ciążowych i lifestylowych. Naturalne, ciepłe zdjęcia — fotograf Łańcut, Rzeszów, Przeworsk, Leżajsk.'
        },
        tlo: { h1: 'Portfolio', wstep: 'Wybierz kategorię i zobacz, jak wyglądają moje sesje.', szer: 96, tekst: 'Każda sesja to osobna historia, dlatego zdjęcia w portfolio pogrupowałam według rodzaju spotkania. Znajdziesz tu naturalne kadry rodzin i dzieci, spokojne portrety kobiet, czułe zdjęcia par, pamiątki z oczekiwania na dziecko oraz codzienne chwile w stylu lifestyle.\n\nFotografuję w plenerze i w domu klientów, zwykle w miękkim, dziennym świetle, bez sztywnych póz. Zależy mi na tym, żebyś na zdjęciach rozpoznał(a) siebie i swoich bliskich, a nie wyreżyserowany obraz. Jeśli nie wiesz, którą kategorię wybrać, napisz do mnie — razem dobierzemy miejsce, porę dnia i klimat sesji.' }
      },

      /* ======================= PORTFOLIO — 5 kategorii (galeria + tekst SEO na końcu) ======================= */
      'pf-dzieci-rodzina': {
        menu: 'Dzieci / Rodzina',
        seo: { title: 'Sesja rodzinna Łańcut i Rzeszów | Natalia Perkowska Fotografia', desc: 'Naturalna sesja rodzinna i zdjęcia dzieci w Łańcucie, Rzeszowie, Przeworsku i Leżajsku. W domu, w plenerze lub w studio. Zobacz galerię i zapytaj o termin.' },
        h1: 'Dzieci i rodzina',
        zdjecia: [
          Z('pf-dzieci-rodzina-01', 'Rodzeństwo przytulone w trawie w jesiennym świetle'),
          Z('pf-dzieci-rodzina-02', 'Dwie dziewczynki idące za rączkę polną drogą'),
          Z('pf-dzieci-rodzina-03', 'Troje dzieci siedzących w wysokiej trawie w lesie'),
          Z('pf-dzieci-rodzina-04', 'Dzieci bawiące się czerwonym balonem w parku'),
          Z('pf-dzieci-rodzina-05', 'Dzieci huśtające się na placu zabaw'),
          Z('pf-dzieci-rodzina-06', 'Rodzice z dwójką małych dzieci spacerujący po łące'),
          Z('pf-dzieci-rodzina-07', 'Rodzina z dziećmi na drewnianej kładce wśród traw'),
          Z('pf-dzieci-rodzina-08', 'Tata z dzieckiem na rękach w złotym świetle, obok mama w trawie'),
          Z('pf-dzieci-rodzina-09', 'Rodzina z trojgiem dzieci przytulona na łące'),
          Z('pf-dzieci-rodzina-10', 'Rodzina z dziećmi tulącymi się w zielonej trawie')
        ],
        tekst: '# Naturalna sesja rodzinna w Łańcucie i Rzeszowie\n\n## Zdjęcia, które pachną codziennością\n\nMarzysz o fotografiach, na których naprawdę rozpoznasz swoją rodzinę? Zapraszam Was na **naturalną sesję rodzinną**, podczas której nie trzeba niczego udawać. Moja **fotografia bez pozowania** polega na podglądaniu prawdziwych emocji: śmiechu, przytulenia, biegu za piłką i spojrzeń, które mówią więcej niż słowa.\n\nWierzę, że najpiękniejsze kadry powstają wtedy, gdy dzieci mogą być sobą. Dlatego w pracy podążam za **rytmem najmłodszych**, a nie za sztywnym scenariuszem. Spokój, cierpliwość i dobra atmosfera są ważniejsze niż idealnie ułożone ręce.\n\n---\n\n# Wybierzcie miejsce, w którym czujecie się najlepiej\n\nFotografuję na terenie **Łańcuta, Rzeszowa, Przeworska, Leżajska** i okolic, do około 50 km od Łańcuta.\n\n## Sesja rodzinna w domu\n\nWasz dom to miejsce, w którym zapisuje się Wasza historia. Podczas **domowej sesji rodzinnej** fotografuję codzienność: wspólne śniadanie, zabawę na dywanie, czytanie przed snem. Nie musicie sprzątać ani niczego przygotowywać, a znajome wnętrze daje dzieciom swobodę.\n\n## Sesja rodzinna w plenerze\n\nOkolice Łańcuta i Rzeszowa to łąki, parki i leśne ścieżki. **Plenerowa sesja rodzinna** to czas wspólnego spaceru, zabawy i odkrywania świata, najlepiej w miękkim świetle o poranku lub tuż przed zachodem słońca.\n\n## Sesja rodzinna w studio\n\nJeśli wolicie jasne, czyste kadry i niezależność od pogody, zapraszam do studia. To spokojna przestrzeń, w której nic nie odciąga uwagi od relacji między Wami.'
      },
      'pf-kobieta': {
        menu: 'Kobieta',
        seo: { title: 'Sesja kobieca Łańcut i Rzeszów | Natalia Perkowska Fotografia', desc: 'Naturalna sesja kobieca i portretowa w Łańcucie, Rzeszowie, Przeworsku i Leżajsku. Portrety, w których wyglądasz jak Ty. Zobacz galerię i zapytaj o termin.' },
        h1: 'Kobieta',
        zdjecia: [
          Z('pf-kobieta-01', 'Czarno-biały portret kobiety z kręconymi włosami'),
          Z('pf-kobieta-02', 'Portret kobiety w ciemnym golfie na szarym tle'),
          Z('pf-kobieta-03', 'Portret kobiety w półcieniu'),
          Z('pf-kobieta-04', 'Kobieta z dłonią przy twarzy — portret w jasnym wnętrzu'),
          Z('pf-kobieta-05', 'Czarno-biały portret uśmiechniętej kobiety z krótkimi włosami'),
          Z('pf-kobieta-06', 'Czarno-biały portret kobiety z rozwianymi włosami'),
          Z('pf-kobieta-07', 'Czarno-biały profil kobiety w świetle z boku'),
          Z('pf-kobieta-08', 'Kobieta z rudymi włosami wśród gałęzi'),
          Z('pf-kobieta-09', 'Portret kobiety w pasiastej bluzce w świetle zachodzącego słońca'),
          Z('pf-kobieta-10', 'Portret młodej kobiety w naturalnym świetle')
        ],
        tekst: '# Sesja kobieca w Łańcucie i Rzeszowie\n\n## Portret, który wygląda jak Ty\n\nSesja kobieca to czas tylko dla Ciebie. Nie musisz być modelką ani znać swojego „dobrego profilu”. Zależy mi na **naturalnych portretach**, w których rozpoznasz siebie: swoje spojrzenie, uśmiech i sposób bycia. Podpowiadam, jak ułożyć dłonie i gdzie patrzeć, ale przede wszystkim rozmawiamy, żebyś poczuła się swobodnie.\n\nTo dobry pomysł na **urodziny, prezent dla siebie, zdjęcia do profilu zawodowego** albo pamiątkę ważnego etapu w życiu. Każdą sesję planujemy indywidualnie, dopasowując stylizację, miejsce i klimat do Ciebie.\n\n---\n\n# Gdzie zrobimy zdjęcia?\n\nPracuję w **Łańcucie, Rzeszowie, Przeworsku, Leżajsku** i okolicach, a wybór miejsca zostawiam Tobie.\n\n## Portret w plenerze\n\nŁąka, park albo droga wśród pól o złotej godzinie. **Plenerowa sesja kobieca** daje miękkie światło i dużo przestrzeni, a ruch i wiatr we włosach dodają zdjęciom życia.\n\n## Sesja kobieca w studio\n\nJasne tło, kontrolowane światło i pełne skupienie na Tobie. **Portret studyjny** sprawdzi się także wtedy, gdy potrzebujesz zdjęć wizerunkowych niezależnie od pogody.\n\n## Sesja w domu\n\nTwoje ulubione wnętrze, filiżanka kawy, światło z okna. **Domowa sesja portretowa** jest najbardziej osobista, a znajome miejsce pomaga się rozluźnić.'
      },
      'pf-pary': {
        menu: 'Pary',
        seo: { title: 'Sesja dla par Łańcut i Rzeszów | Natalia Perkowska Fotografia', desc: 'Naturalna sesja dla par, narzeczeńska i rocznicowa w Łańcucie, Rzeszowie, Przeworsku i Leżajsku. Zdjęcia pełne emocji. Zobacz galerię i zapytaj o termin.' },
        h1: 'Pary',
        zdjecia: [
          Z('pf-pary-01', 'Para idąca pod łukiem w czarno-białym kadrze'),
          Z('pf-pary-02', 'Para przytulona w wysokich trawach'),
          Z('pf-pary-03', 'Splecione dłonie pary z obrączką'),
          Z('pf-pary-04', 'Para przytulona na tle wzgórz'),
          Z('pf-pary-05', 'Para w jasnych ubraniach na skalistej plaży'),
          Z('pf-pary-06', 'Para tańcząca na trawie, kadr z dołu'),
          Z('pf-pary-07', 'Uśmiechnięta para w jasnych ubraniach'),
          Z('pf-pary-08', 'Para siedząca na kamiennych schodach'),
          Z('pf-pary-09', 'Para w uścisku o zachodzie słońca'),
          Z('pf-pary-10', 'Uśmiechnięta para przy drzewie')
        ],
        tekst: '# Sesja dla par w Łańcucie, Rzeszowie i okolicach\n\n## Zdjęcia, na których widać Waszą bliskość\n\nSesja dla par to okazja, żeby zatrzymać to, co między Wami jest najcenniejsze: wspólny śmiech, czułe spojrzenia, ciepło dłoni. Nie ustawiam Was w sztywnych pozach. Proponuję **spacer, rozmowę i drobne zadania**, dzięki którym zapominacie o aparacie, a ja zbieram prawdziwe, **naturalne kadry**.\n\nTaka sesja sprawdzi się jako **sesja narzeczeńska**, rocznicowa, prezent albo pamiątka zwyczajnego, ale ważnego etapu we dwoje. Nie potrzebujecie doświadczenia przed obiektywem. Wystarczy, że będziecie ze sobą.\n\n---\n\n# Gdzie spotkamy się na sesji?\n\nFotografuję w **Łańcucie, Rzeszowie, Przeworsku, Leżajsku** i okolicach, w miejscu, które jest dla Was ważne.\n\n## Sesja par w plenerze\n\nPola, łąki, aleje drzew albo ulubiony zakątek miasta. **Plenerowa sesja dla par** o wschodzie lub zachodzie słońca ma niepowtarzalne, ciepłe światło i dużo przestrzeni na spontaniczne ujęcia.\n\n## Sesja par w domu\n\nPoranna kawa, wspólne gotowanie, leniwy wieczór na kanapie. **Domowa sesja dla par** pokazuje codzienność, którą tworzycie razem, bez udawania.\n\n## Sesja par w studio\n\nJasne, minimalistyczne tło i miękkie światło, które podkreśla emocje. Studio to dobry wybór, gdy pogoda nie dopisuje albo wolicie prywatność.'
      },
      'pf-ciaza': {
        menu: 'Ciąża',
        seo: { title: 'Sesja ciążowa Łańcut i Rzeszów | Natalia Perkowska Fotografia', desc: 'Delikatna sesja ciążowa w Łańcucie, Rzeszowie, Przeworsku i Leżajsku. W domu, w plenerze lub w studio. Zobacz galerię i zapytaj o wolny termin.' },
        h1: 'Ciąża',
        zdjecia: [
          Z('pf-ciaza-01', 'Kobieta w ciąży w polu w złotym świetle'),
          Z('pf-ciaza-02', 'Sylwetka kobiety w ciąży o zachodzie słońca'),
          Z('pf-ciaza-03', 'Kobieta w ciąży nad morzem'),
          Z('pf-ciaza-04', 'Sylwetka kobiety w ciąży przy oknie, ujęcie czarno-białe'),
          Z('pf-ciaza-05', 'Sylwetka brzucha ciążowego w kontrastowym świetle'),
          Z('pf-ciaza-06', 'Kobieta w ciąży w drzwiach, w ciepłym świetle'),
          Z('pf-ciaza-07', 'Kobieta w ciąży przy oknie w jasnym wnętrzu'),
          Z('pf-ciaza-08', 'Brzuch ciążowy i twarz wyglądająca zza ściany'),
          Z('pf-ciaza-09', 'Kobieta w ciąży w profilu na jasnym tle'),
          Z('pf-ciaza-10', 'Kobieta w ciąży z dłońmi na brzuchu, ujęcie studyjne')
        ],
        tekst: '# Sesja ciążowa w Łańcucie i Rzeszowie\n\n## Zatrzymaj czas oczekiwania\n\nCiąża to wyjątkowy, krótki etap, który szybko mija. **Sesja ciążowa** pozwala zatrzymać go w kadrze: delikatną sylwetkę, dłonie na brzuchu, ciszę przed pierwszym spotkaniem z maluszkiem. Fotografuję ciepło i bez pośpiechu, dbając o Twój komfort i dobre samopoczucie.\n\nNajczęściej sesje planujemy w **trzecim trymestrze**, kiedy brzuszek jest już wyraźnie widoczny, ale dokładny termin ustalamy indywidualnie, zawsze z uwzględnieniem Twoich sił. Na sesję możesz zaprosić partnera lub starsze dzieci, a wspólne ujęcia będą piękną pamiątką dla całej rodziny.\n\n---\n\n# Gdzie powstaną zdjęcia?\n\nPracuję w **Łańcucie, Rzeszowie, Przeworsku, Leżajsku** i okolicach.\n\n## Sesja ciążowa w domu\n\nMiękkie światło z okna, ulubiony sweter, przygotowana przez Was kołyska. **Domowa sesja ciążowa** jest spokojna i intymna, w znajomej przestrzeni, w której czujesz się najlepiej.\n\n## Sesja ciążowa w plenerze\n\nŁąka w złotej godzinie, droga wśród pól, brzeg wody. **Plenerowa sesja ciążowa** to naturalne światło, przestrzeń i lekkość, a delikatnie rozwiana sukienka dodaje kadrom romantyzmu.\n\n## Sesja ciążowa w studio\n\nJasne, minimalistyczne tło i subtelne światło, które podkreśla kształty. Studio daje komfort niezależny od pogody i temperatury.'
      },
      'pf-lifestyle': {
        menu: 'Lifestyle',
        seo: { title: 'Sesja lifestyle Łańcut i Rzeszów | Natalia Perkowska Fotografia', desc: 'Reporterska sesja lifestyle w domu i w plenerze: Łańcut, Rzeszów, Przeworsk, Leżajsk. Codzienność w ciepłych kadrach. Zobacz galerię i zapytaj o termin.' },
        h1: 'Lifestyle',
        zdjecia: [
          Z('pf-lifestyle-01', 'Mama z roześmianym synkiem na kanapie'),
          Z('pf-lifestyle-02', 'Mama całująca córkę w czoło, siedzą na dywanie'),
          Z('pf-lifestyle-03', 'Mama z córką na sofie w ciepłym świetle okna'),
          Z('pf-lifestyle-04', 'Mama bawiąca się z córką na kanapie'),
          Z('pf-lifestyle-05', 'Mama i córka przytulone policzkami'),
          Z('pf-lifestyle-06', 'Mama i córka tańczące w salonie'),
          Z('pf-lifestyle-07', 'Czarno-biały portret mamy z córką'),
          Z('pf-lifestyle-08', 'Sylwetka mamy unoszącej dziecko przy oknie z firanką'),
          Z('pf-lifestyle-09', 'Poranna kawa i koc w przytulnym wnętrzu'),
          Z('pf-lifestyle-10', 'Kobieta przy oknie w nastrojowym wnętrzu')
        ],
        tekst: '# Sesja lifestyle w Łańcucie, Rzeszowie, Przeworsku i Leżajsku\n\n## Codzienność, która zasługuje na kadr\n\nNajcenniejsze wspomnienia kryją się w zwykłych chwilach: poranna kawa, wspólne gotowanie, zabawa na kanapie, wieczorne czytanie. **Sesja lifestyle** to reporterskie spojrzenie na Waszą codzienność. Przychodzę do Was, towarzyszę Wam bez ustawiania i pozowania, a Wy zajmujecie się tym, co zwykle robicie.\n\nDzięki temu powstają **prawdziwe, ciepłe zdjęcia**, na których widać relacje, emocje i charakter Waszego domu. To idealny pomysł dla rodzin, mam z dziećmi, par i każdego, kto chce zapamiętać swoje „tu i teraz”.\n\n---\n\n# Gdzie fotografuję sesje lifestyle?\n\nDziałam w **Łańcucie, Rzeszowie, Przeworsku, Leżajsku** i okolicach, do około 50 km od Łańcuta.\n\n## Sesja lifestyle w Waszym domu\n\nTo najbardziej naturalne miejsce na lifestyle. **Domowa sesja lifestyle** pokazuje Waszą przestrzeń i rytm dnia. Nie musicie nic przygotowywać, wystarczy, że będziecie sobą.\n\n## Sesja lifestyle w plenerze\n\nSpacer, piknik na łące, wizyta w ulubionym zakątku. **Plenerowa sesja lifestyle** łączy swobodę zabawy z pięknym, naturalnym światłem.\n\n## Sesja lifestyle w ulubionym miejscu\n\nRodzinny ogród, miejsce, w którym się poznaliście, albo kawiarnia z klimatem. Powiedzcie, co jest dla Was ważne, a zaplanujemy sesję właśnie tam.'
      },

      /* ======================= CENNIK ======================= */
      cennik: {
        seo: {
          title: 'Cennik sesji zdjęciowych | Natalia Perkowska Fotografia',
          desc: 'Sprawdź cennik sesji zdjęciowych w Łańcucie i okolicach: pakiety Chwila, Pamiątka i Opowieść z cenami. Voucher na prezent. Zapytaj o termin.'
        },
        tlo: {
          h1: 'Oferta fotograficzna',
          tekst: 'Sesje wykonuję zarówno w plenerze i w studio, jak i w domach klientów. Przed naszym spotkaniem poproszę Cię o zdecydowanie, w którym miejscu chciałabyś mieć zrealizowaną sesję. Jeśli nie masz pewności, koniecznie mi o tym powiedz, na pewno znajdziemy najlepsze rozwiązanie. Przed sesją możesz mi również wysłać przykładowe zdjęcia, które Ci się szczególnie podobają, inspirują i są bliskie Twojej estetyce. Do każdego spotkania podchodzę w indywidualny sposób, ponieważ Wasze zadowolenie jest dla mnie najważniejsze.\n\nPrzed sesją wspólnie ustalimy wszystkie szczegóły, by w dniu spotkania wszyscy czuli się swobodnie, a efekt był wart poświęconego czasu.\n\nPoniżej znajdziesz dokładne informacje o pakietach, które mam w swojej ofercie.'
        },
        pakiety: { h2: 'Dostępne pakiety', btn: 'Zapytaj o termin' },
        uwaga: 'Dojazd do klienta w promieniu do 50 km od Łańcuta. Dojazd do 20 km od Łańcuta jest wliczony w cenę, dalej doliczam 1,50 zł za każdy kilometr. Rezerwację potwierdza bezzwrotny zadatek 100 zł, a odbiór zdjęć w wersji elektronicznej w trybie EKSPRESS (do 7 dni roboczych) kosztuje dodatkowo 100 zł. Podany cennik ma charakter informacyjny — dokładną wycenę ustalimy po rozmowie.',
        vouchery: {
          h2: 'Vouchery',
          tekst: 'Szukasz pomysłu na wyjątkowy prezent? Podaruj bliskiej osobie sesję zdjęciową! Voucher możesz przeznaczyć na dowolny pakiet, a obdarowana osoba sama wybierze termin i miejsce. Ja dopasuję sesję do jej stylu.\n\nBon jest ważny 12 miesięcy od daty zakupu i nie podlega wymianie na gotówkę ani zwrotowi. Na życzenie przygotuję ręcznie wykonany voucher w cenie zakupu. Napisz do mnie, a ustalimy szczegóły.',
          btn: 'Zapytaj o voucher',
          img: IMG + 'bony-tlo-prezent-sesja.webp',
          alt: 'Białe pudełko z czerwoną wstążką — voucher na sesję zdjęciową',
          przyklady: [
            { nazwa: 'Voucher „Chwila”', opis: 'Krótka sesja dla dwojga lub całej rodziny — na urodziny, rocznicę albo bez okazji. Obejmuje 20 zdjęć w wersji elektronicznej.', cena: '350 zł', widoczna: true },
            { nazwa: 'Voucher „Opowieść”', opis: 'Dłuższa sesja z kilkoma miejscami i zmianami stylizacji — prezent, który zostaje na lata. Obejmuje 80 zdjęć w wersji elektronicznej.', cena: '950 zł', widoczna: true }
          ]
        }
      },

      /* ======================= REGULAMIN + FAQ ======================= */
      regulamin: {
        seo: {
          title: 'Regulamin sesji zdjęciowej i FAQ | Natalia Perkowska Fotografia',
          desc: 'Regulamin sesji zdjęciowej Natalii Perkowskiej: rezerwacja terminu, przebieg sesji, czas realizacji, prawa do zdjęć oraz najczęstsze pytania (FAQ).'
        },
        tlo: { h1: 'Regulamin' },
        // Regulamin dostarczony przez klientkę (oryginalny tekst; poprawiono tylko oczywiste literówki). Edycja: panel → Regulamin.
        tekst: 'Poniższy regulamin powstał w celu ułatwienia kontaktu i dobrej współpracy z Tobą – nazwanym/ą w regulaminie KLIENTEM, a mną czyli FOTOGRAFEM.\n\n**1.** Każdy Klient przed sesją otrzymuje link do tego regulaminu i ma obowiązek zapoznania się z nim. Umówienie się na sesję zdjęciową jest jednocześnie akceptacją warunków panujących w regulaminie.\n\n**2.** Niniejszy regulamin jest obowiązkowym dokumentem, z którym klient ma obowiązek zapoznać się przed wykonaniem sesji zdjęciowej. Zapisanie się na sesję jest równoznaczne z zapoznaniem się i akceptacją regulaminu. Nieprzeczytanie tego dokumentu nie zwalnia klienta z przestrzegania zasad w nim zawartych.\n\n**3.** Po rezerwacji terminu sesji klient ma 3 dni na dokonanie wpłaty bezzwrotnego zadatku w wysokości 100 zł. Brak dokonania wpłaty jest równoznaczne z rezygnacją z sesji, zaś w przypadku rezygnacji z sesji zadatek przepada.\n\n**4.** Jeśli z ważnych przyczyn losowych Klient lub Fotograf nie może pojawić się na sesji to należy odwołać ją min. 24 h przed terminem sesji. W przypadku takiej sytuacji ustalimy nowy termin sesji.\n\n**5.** W przypadku sesji plenerowych jedynie bardzo złe warunki pogodowe są wskazaniem do przełożenia terminu sesji, np. porywisty wiatr, burza, duży mróz. Zachmurzone niebo, mgła, przelotny deszcz nie są przeciwskazaniem do sesji. W przypadku plenerów to wręcz dodatkowe atuty, które dodadzą kadrom sporo magii.\n\n**6.** Płatność za sesję następuje w dniu sesji gotówką, a za dodatkowe kadry płatność przy odbiorze zdjęć. Istnieje możliwość płatności przelewem za sesję, ale przelew powinien być wykonany przed sesją tak, aby w dniu sesji wpłata była zaksięgowana na koncie.\n\n**7.** W przypadku sesji rodzinnej sesja dotyczy jednej konkretnej rodziny, która składa się z określonej liczby osób, o której muszę zostać poinformowana przed sesją. Nie ma możliwości by do sesji w trakcie jej trwania dołączyły dodatkowe osoby (np. znajomi, kuzynostwo).\n\n**8.** Klient otrzymuje jedynie obrobione pliki zgodnie z wybranym pakietem. Nie ma możliwości otrzymania/zakupu surowych zdjęć RAW.\n\n**9.** Po wykonanej sesji w terminie do 5 dni Klient otrzymuje zdjęcia do wyboru w prywatnej galerii. Fotografie w galeriach to surowe pliki niepoddane obróbce graficznej, w pomniejszonej rozdzielczości, zabezpieczone znakiem wodnym. Wydłużenie czasu wyboru zdjęć przez klienta może skutkować wydłużeniem terminu oddania gotowego materiału. Brak wyboru zdjęć przez klienta w przeciągu podanego czasu automatycznie skutkuje wyborem zdjęć przez fotografa.\n\n**10.** W terminie do 30 dni od wyboru zdjęć przez Klienta, Fotograf prześle na maila gotowe zdjęcia w wersji elektronicznej oraz powiadomi o terminie odbioru odbitek oraz domówionych fotoproduktach.\n\n**11.** Istnieje możliwość odbioru gotowej sesji w wersji elektronicznej w terminie do 7 dni roboczych od jej wykonania za dodatkową opłatą 100 zł, jest to tzw. usługa EKSPRESS.\n\n**12.** Fotograf przetrzymuje niewybrane zdjęcia na dysku do czasu oddania gotowych zdjęć czyli realizacji zamówienia. W tym czasie Klient może dokupić dodatkowe ujęcia. Po obróbce i oddaniu gotowych zdjęć klientowi, pozostałe zdjęcia są usuwane z dysku. Po realizacji zamówienia obrobione zdjęcia są przechowane 6 miesięcy - po tym czasie są nieodwracalnie usuwane z dysku.\n\n**13.** Zgodnie z prawem autorskim klient zobowiązuje się nie edytować gotowych zdjęć np. nakładać filtrów, edytować na własną rękę.\n\n**14.** Klient oświadcza, że zapoznał się z portfolio fotografa i akceptuje ustaloną estetykę bez późniejszych dodatkowych żądań w kwestii obróbki graficznej oraz retuszu. Nie ma możliwości reklamacji ujęć w oparciu o wyżej wymienione aspekty. Zastrzegam także, że każda z sesji różni się od siebie, a zmiany te wynikają z różnych warunków plenerowych (pora roku, pora dnia, miejsce, warunki oświetleniowe) oraz oczekiwań Klienta ustalonych z fotografem przed sesją.\n\n**15.** Zakres standardowej obróbki nie obejmuje przekopiowywania postaci na zdjęciach, otwierania zamkniętych oczu na zdjęciu, usuwanie zmarszczek, wykonywania makijażu w programie Photoshop, "prasowania" ubrań w programie, farbowania odrostów włosów i paznokci. Taki rodzaj obróbki jest dodatkowo płatny.\n\n**16.** Przed sesją Klient deklaruje wybrany pakiet zdjęciowy. Po sesji pakiet nie może zostać pomniejszony. Do każdego pakietu można dokupić dodatkowe, obrobione zdjęcia w wyznaczonej cenie. Szczegóły w zakładce Oferta.\n\n**17.** Istnieje możliwość wykupienia sesji w postaci bonu podarunkowego. Bon ma ważność 12 miesięcy od daty zakupu i w tym czasie należy wykonać sesję. Istnieje możliwość otrzymania ręcznie wykonanego vouchera w cenie zakupu. Bonu nie można wymienić na gotówkę jak również nie można go zwrócić. Po upływie 12 miesięcy bez żadnego kontaktu od Klienta, bon traci swoją ważność. Wskazane jest więc aby obdarowana osoba zgłosiła się jak najwcześniej do Fotografa w celu ustalenia terminu oraz szczegółów sesji. Zgłoszenie się do Fotografa kilka dni przed końcem ważności bonu nie daje gwarancji wykonania sesji.\n\n**18.** Klient może dobrowolnie wyrazić zgodę na przetwarzanie swoich danych osobowych w tym na wykorzystanie swojego wizerunku utrwalonego na wykonanych fotografiach w celach marketingowych i promocyjnych przez ich publikację na stronie internetowej (www), za pośrednictwem portali społecznościowych takich jak Facebook (Zaczarowane Sesje - Natalia Perkowska), Instagram (@zaczarowane_sesje) oraz w galeriach i wystawach, wykorzystywania w portfolio drukowanym (zdjęcia, fotoksiążki, fotoalbumy, fotoobrazy, ulotki, wizytówki, banery itp.) i udostępnianym klientom i potencjalnym klientom, oraz przekazanie danych osobowych w postaci wizerunku usługodawcom zewnętrznym z którymi wykonawca usługi współpracuje w obrębie działalności którą prowadzi.\n\n*Szanowny Kliencie - dla Fotografa zgoda na publikacje jest niezwykle ważna, bo to jedyna droga by móc promować swoją pracę. Jest mi bardzo miło kiedy mogę pochwalić się efektami sesji i gdy ktoś tak jak Ty trafi do mnie widząc Twoje zdjęcia.*\n\n**19.** Udostępnianie i rozpowszechnianie zdjęć w celach zarobkowych/komercyjnych bez mojej zgody jest zabronione.\n\n**20.** Moja praca jest również moją wielką pasją, co dla Was stanowi wspaniały bonus, ponieważ możecie mieć pewność, że oddam jej całe swoje serce i zaangażowanie. Wszyscy Klienci są dla mnie równie ważni, to dzięki Wam mogę się rozwijać i tworzyć piękne kadry. Każdy moment spędzony z Wami to dla mnie zaszczyt.',
        aktualizacja: '2026-11-25',
        faq: {
          h2: 'FAQ',
          // ok: true = odpowiedź pochodzi z briefu i trafia do danych strukturalnych FAQPage; false = propozycja / do uzupełnienia
          pytania: [
            { q: 'W jakim miejscu wykonywane są sesje?', a: 'Fotografuję w plenerze, w studio oraz w domach klientów. Pracuję na terenie gminy Łańcut, a także w Rzeszowie, Leżajsku, Przeworsku i okolicach — do ok. 50 km od Łańcuta.', ok: true, widoczna: true },
            { q: 'Co ubrać na sesję i jak się przygotować?', a: 'Najlepiej przyjść wypoczętą i w ubraniach, w których czujesz się dobrze. Postaw na proste ubrania w stonowanych kolorach i unikaj dużych napisów. Szczegółowe wskazówki dotyczące stylizacji ustalimy po umówieniu terminu.', ok: false, widoczna: true },
            { q: 'Jaki jest czas oczekiwania na gotowe zdjęcia?', a: 'Gotowe, wyretuszowane zdjęcia otrzymasz po zaledwie 2 tygodniach od sesji.', ok: true, widoczna: true },
            { q: 'Czy muszę mieć profesjonalny makijaż i ułożone włosy?', a: 'Nie. Wystarczy, że będziesz wyglądać tak, jak czujesz się najlepiej na co dzień. Jeśli chcesz, możesz skorzystać z makijażu, ale nie jest to wymagane — zależy mi na naturalności.', ok: false, widoczna: true },
            { q: 'Nie potrafię pozować. Obawiam się, że źle wyjdę na zdjęciach', a: 'Nie musisz umieć pozować. Podczas spotkania dbam o ciepłą atmosferę, we wszystkim pomagam i staram się, żebyś czuł(a) się swobodnie — dzięki temu ujęcia są naturalne i autentyczne.', ok: true, widoczna: true },
            { q: 'Czy posiadasz garderobę, z której mogę skorzystać?', a: 'Nie prowadzę garderoby, ale chętnie doradzę przy wyborze strojów. Najlepiej sprawdzają się proste, jednolite ubrania w stonowanych kolorach, w których dobrze się czujesz.', ok: false, widoczna: true },
            { q: 'Czy konieczna jest zgoda na publikację zdjęć?', a: 'Zgoda jest dobrowolna. Zdjęcia z sesji mogę pokazać na stronie, w mediach społecznościowych i w portfolio tylko za Twoją zgodą, a w sprawie zdjęć dzieci decydują rodzice. Szczegóły są w punkcie 18 regulaminu.', ok: false, widoczna: true },
            { q: 'Czy otrzymam surowe pliki?', a: 'Nie, surowych plików RAW nie przekazuję ani nie sprzedaję. Najpierw wybierasz zdjęcia z prywatnej galerii (pliki w mniejszej rozdzielczości, ze znakiem wodnym), a potem dostajesz je obrobione, zgodnie z wybranym pakietem.', ok: false, widoczna: true },
            { q: 'Czy oferujesz albumy lub odbitki?', a: 'Tak. Oprócz zdjęć w wersji elektronicznej możesz zamówić odbitki i fotoprodukty, np. fotoksiążki czy fotoobrazy. Szczegóły i ceny ustalamy indywidualnie.', ok: false, widoczna: true },
            { q: 'Czy jest możliwość zakupu vouchera prezentowego?', a: 'Tak — w Cenniku, w sekcji Vouchery, znajdziesz informacje o bonach podarunkowych na sesję zdjęciową.', ok: false, widoczna: true },
            { q: 'Czy można uzyskać rabat na sesje?', a: 'Czasem przygotowuję oferty specjalne, o których informuję na stronie i w mediach społecznościowych. Po rabat na kolejną sesję możesz zapytać również w wiadomości.', ok: false, widoczna: true }
          ]
        }
      },

      /* ======================= KONTAKT ======================= */
      kontakt: {
        seo: {
          title: 'Fotograf Łańcut — kontakt | Natalia Perkowska Fotografia',
          desc: 'Zapytaj o termin sesji zdjęciowej: zadzwoń, napisz e-mail lub wiadomość na Instagramie albo wyślij formularz. Fotograf Łańcut, Rzeszów, Przeworsk, Leżajsk.'
        },
        tlo: {
          h1: 'Kontakt',
          tekst: 'Chcesz umówić sesję albo masz pytanie o ofertę? Napisz do mnie przez formularz poniżej, zadzwoń lub odezwij się w mediach społecznościowych. Odpowiem najszybciej, jak to możliwe, a potem wspólnie wybierzemy termin i miejsce sesji.'
        }
      },

      /* ======================= BLOG ======================= */
      blog: {
        seo: {
          title: 'Blog fotograficzny | Natalia Perkowska Fotografia',
          desc: 'Porady i inspiracje przed sesją zdjęciową: co ubrać, jak przygotować dziecko, kiedy zaplanować sesję ciążową. Blog fotografa z Łańcuta.'
        },
        tlo: { h1: 'Blog', wstep: 'Porady, inspiracje i zakulisowe historie z sesji.' },
        // Wpisy startowe są propozycją (do edycji lub usunięcia w panelu). „Publikuj od” = data, od której wpis jest widoczny; „wstrzymaj” ukrywa wpis.
        wpisy: [
          {
            tytul: 'Co ubrać na sesję zdjęciową? Siedem prostych zasad', slug: 'co-ubrac-na-sesje-zdjeciowa', data: '2026-12-05', od: '2026-12-05', wstrzymaj: false,
            img: IMG + 'pf-pary-07-800.webp', alt: 'Uśmiechnięta para w jasnych, prostych ubraniach',
            skrot: 'Strój naprawdę zmienia zdjęcia. Sprawdź siedem prostych zasad, dzięki którym poczujesz się w nich dobrze, a kadry będą spokojne i ponadczasowe.',
            tresc: 'Strój ma duży wpływ na to, jak wyglądają zdjęcia, ale nie musisz planować go tygodniami. Oto kilka prostych zasad, które sprawdzają się na większości sesji.\n\n## 1. Wybierz ubrania, w których czujesz się dobrze\n\nNajważniejsza jest wygoda. Jeśli czujesz się swobodnie, to widać na zdjęciach. Unikaj ubrań, które uwierają, ciągle się podwijają albo wymagają poprawiania.\n\n## 2. Postaw na stonowane kolory\n\nBeże, biele, szarości, ciepłe brązy i butelkowa zieleń wyglądają spokojnie i ponadczasowo. Nie musicie nosić identycznych ubrań, ale warto, by Wasze kolory ze sobą współgrały.\n\n## 3. Unikaj dużych napisów i krzykliwych wzorów\n\nGrafiki i logotypy odciągają uwagę od twarzy. Delikatne wzory, kratka czy drobne paski są w porządku.\n\n## 4. Pomyśl o warstwach\n\nSweter, kardigan, koszula narzucona na ramiona albo szal dodają kadrom głębi i pozwalają zmienić wygląd bez przerwy na przebieranie.\n\n## 5. Zadbaj o dopasowanie do miejsca\n\nNa łące świetnie wyglądają zwiewne sukienki, w domu miękkie swetry i domowe dresy w dobrym gatunku, a w studio proste, jednokolorowe ubrania.\n\n## 6. Dopasuj strój do pory roku\n\nLatem lekkie tkaniny, jesienią i zimą ciepłe płaszcze, rękawiczki i szaliki. Zmarznięte dzieci i dorośli nie uśmiechają się naturalnie.\n\n## 7. Zapytaj mnie\n\nNie wiesz, co wybrać? Napisz do mnie przed sesją, chętnie doradzę i pomogę dobrać stylizację do miejsca i Waszego charakteru.'
          },
          {
            tytul: 'Jak przygotować dziecko do sesji rodzinnej', slug: 'jak-przygotowac-dziecko-do-sesji-rodzinnej', data: '2026-12-03', od: '2026-12-03', wstrzymaj: false,
            img: IMG + 'pf-dzieci-rodzina-04-800.webp', alt: 'Dzieci bawiące się czerwonym balonem w parku',
            skrot: 'Sesja z dziećmi nie musi być stresująca. Kilka prostych rzeczy, dzięki którym maluchy poczują się swobodnie, a rodzice zrelaksują się razem z nimi.',
            tresc: 'Wielu rodziców obawia się, że dziecko nie będzie współpracować. Dobra wiadomość: nie musi. Najlepsze zdjęcia z dziećmi powstają wtedy, gdy mogą być sobą. Oto, jak ułatwić sobie przygotowania.\n\n## Wybierz dobrą porę dnia\n\nUmówcie sesję w godzinach, w których dziecko jest wypoczęte i najedzone, najlepiej po drzemce. Zmęczony i głodny maluch ma prawo się buntować.\n\n## Nie opowiadaj o „pozowaniu”\n\nZamiast mówić „będziemy robić zdjęcia, bądź grzeczny”, powiedz, że wybieramy się na wspólną zabawę i spacer. Dla dziecka to znacznie mniej stresujące.\n\n## Zabierz ulubione rzeczy\n\nMała przytulanka, ulubiona piłka czy bańki mydlane potrafią zdziałać cuda. Zabawki pomagają też zająć ręce i dodają zdjęciom charakteru.\n\n## Odpuść perfekcję\n\nMinę, której nie da się wymusić, uchwycę innym razem. Ucieczki, śmiech, przytulenie w ostatniej chwili — to właśnie te momenty najczęściej stają się ulubionymi kadrami.\n\n## Bądźcie razem\n\nDzieci biorą przykład z rodziców. Jeśli Wy się bawicie i dobrze czujecie, one robią to samo. Resztą zajmę się ja, dostosowując tempo sesji do energii najmłodszych.'
          },
          {
            tytul: 'Sesja ciążowa — kiedy ją zaplanować i jak się przygotować', slug: 'sesja-ciazowa-kiedy-i-jak-sie-przygotowac', data: '2026-12-01', od: '2026-12-01', wstrzymaj: false,
            img: IMG + 'pf-ciaza-01-800.webp', alt: 'Kobieta w ciąży w polu w złotym świetle',
            skrot: 'Kiedy najlepiej zaplanować sesję ciążową, w co się ubrać i kogo zaprosić? Odpowiedzi na pytania, które słyszę najczęściej.',
            tresc: 'Sesja ciążowa to piękna pamiątka tego wyjątkowego czasu. Najczęściej pytacie mnie o to, kiedy ją zaplanować i jak się do niej przygotować.\n\n## Kiedy zaplanować sesję?\n\nNajczęściej wybieramy trzeci trymestr, kiedy brzuszek jest już wyraźnie zaokrąglony, a Ty wciąż dobrze się czujesz. Dokładny termin ustalamy indywidualnie, uwzględniając Twoje samopoczucie, zalecenia lekarza i dostępność światła.\n\n## W co się ubrać?\n\nDobrze sprawdzają się dopasowane sukienki, które podkreślają sylwetkę, miękkie swetry, koszule narzucone na ramiona albo lekkie, zwiewne tkaniny. Wybierz rzeczy, w których czujesz się pięknie i wygodnie. Jeśli nie masz pewności, napisz, a doradzę.\n\n## Gdzie powstaną zdjęcia?\n\nMożemy spotkać się w Twoim domu, w plenerze albo w studio. Dom daje intymność, plener dużo światła i przestrzeni, a studio komfort niezależny od pogody.\n\n## Kogo zaprosić?\n\nNa sesję możesz przyjść sama, z partnerem albo z całą rodziną. Wspólne zdjęcia z mężem, starszymi dziećmi czy nawet ulubionym psem będą ważną pamiątką.\n\n## Jak się przygotować?\n\nWyśpij się, zjedz coś przed sesją i zabierz wodę. Resztą zajmę się ja, a Ty skup się na tym, by dobrze się bawić.'
          }
        ]
      },

      /* ======================= O MNIE ======================= */
      'o-mnie': {
        seo: {
          title: 'Fotograf lifestylowy Łańcut | Natalia Perkowska Fotografia',
          desc: 'Poznaj Natalię Perkowską — fotografkę z Łańcuta. Naturalny, ciepły, reporterski styl i indywidualne podejście do kobiet, par i rodzin. Zapytaj o termin sesji.'
        },
        h1: 'Kilka słów o mnie',
        cytat: 'Każda chwila ma swoje piękno.',
        // [DO PODMIANY] zdjęcie portretowe Natalii (obecne to zdjęcie zastępcze)
        img: IMG + 'o-mnie-portret.webp',
        alt: 'Dłonie trzymające aparat fotograficzny — zdjęcie zastępcze do podmiany na portret fotografki',
        tekst: 'Cześć! Mam na imię Natalia i fotografuję w Łańcucie oraz w okolicznych miejscowościach: w Rzeszowie, Przeworsku i Leżajsku.\n\nSwoją pracę traktuję jak pasję, a nie tylko zawód. **Fotografuję z miłością**, bo wierzę, że każda chwila ma swoje piękno, a ja mogę pomóc je zatrzymać w kadrze. Najbardziej lubię spokojne, naturalne sesje: z kobietami, parami i rodzinami z dziećmi. Takie, po których zostają nie tylko zdjęcia, ale i dobre wspomnienia.\n\nMój styl to **naturalność, ciepło i reporterskie spojrzenie**. Nie lubię sztywnego pozowania. Wolę, gdy możecie być sobą: śmiać się, przytulać, bawić. Do każdej sesji podchodzę indywidualnie, bo wiem, że Wasze zadowolenie jest najważniejsze.\n\nPracuję na profesjonalnym sprzęcie, a każde zdjęcie dopracowuję z dużą starannością, tak by na końcu wyglądało jak najbardziej naturalnie. Dzięki nowoczesnym metodom retuszu gotowe zdjęcia otrzymujesz już po dwóch tygodniach.\n\nFotografuję w plenerze, w studio i w domach klientów. Jeśli czujesz, że chcesz zatrzymać ważny moment, napisz do mnie. Wspólnie wybierzemy termin i miejsce, które będą najlepsze dla Ciebie.'
      },

      /* ======================= POLITYKA ======================= */
      polityka: {
        seo: {
          title: 'Polityka prywatności | Natalia Perkowska Fotografia',
          desc: 'Polityka prywatności i cookies serwisu Natalia Perkowska Fotografia: administrator danych, cele przetwarzania, prawa osób oraz Piksel Facebooka po zgodzie.'
        },
        tlo: { h1: 'Polityka prywatności' },
        dodatek: '',
        aktualizacja: '25 listopada 2026'
      }
    }
  };

});
