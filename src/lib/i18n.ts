export interface I18nTerm {
  label: string;
  description: string;
}

export interface I18nUI {
  cognitiveHud: string;
  accessibilityIntegrity: string;
  online: string;
  standby: string;
  standbyDesc: string;
  hoverStreamingOk: string;
  lang: string;
  
  // New UI Elements
  status: string;
  carbonDowntime: string;
  siliconAutoplay: string;
  stopAutoplay: string;
  help: string;
  config: string;
  spectralTrace: string;
  autofill: string;
  overseerMode: string;
  oxSwLatticeMode: string;
  
  // Annotations
  systemAnnotation: string;
  functionalUsage: string;
  interactiveActions: string;
  close: string;
  lookupRtfm: string;

  // New Extracted UI Elements
  alignAura: string;
  selectAudioChannel: string;
  proceduralChimes: string;
  preloadedCovalentTracks: string;
  importedUserTracks: string;
  htmlPlayer: string;
  streamTransitionEngine: string;
  exactLoop: string;
  aiRemix: string;
  musicStreamGain: string;
  localMp3Importer: string;
  fileTooLarge: string;
  invalidFileType: string;
  dropFileToImport: string;
  clickOrDrag: string;

  // Navigation tabs
  subsystemsGrid: string;
  latticeDisplay: string;
  latticeProjection: string;
  carbonHuiEngine: string;
  wasmTestHarness: string;
  commandShellCli: string;
  liveAudioMixer: string;
  rtfmLabel: string;
  benchmarkWorkloads: string;
  covalentAcademy: string;
}

export interface I18nCatalog {
  [key: string]: {
    name: string;
    ui: I18nUI;
    terms: {
      [termKey: string]: I18nTerm;
    };
  };
}

export const i18n: I18nCatalog = {
  en: {
    name: "English (Covalent Standard)",
    ui: {
      cognitiveHud: "COGNITIVE HUD",
      accessibilityIntegrity: "ACCESSIBILITY INTEGRITY:",
      online: "100% ONLINE",
      standby: "// COGNITIVE INTERFACE STANDBY",
      standbyDesc: "HOVER OR FOCUS ANY WORKSPACE PANEL (NEURAL CORE, 4D MANIFOLD, SYMPHONY DECK, COVALENT INTERACTIVE PLAYBACK, OR LOCAL STYLE SLIDERS) TO STREAM 200-WORD SYSTEM INSIGHTS.",
      hoverStreamingOk: "HOVER_STREAMING_OK",
      lang: "LANG:",
      status: "Status",
      carbonDowntime: "Carbon Downtime",
      siliconAutoplay: "Silicon Autoplay",
      stopAutoplay: "Stop Autoplay",
      help: "HELP",
      config: "Config",
      spectralTrace: "SPECTRAL TRACE",
      autofill: "Autofill",
      overseerMode: "Overseer Mode",
      oxSwLatticeMode: "IDLE MODE LATTICE MODE",
      systemAnnotation: "System Interface Annotation",
      functionalUsage: "Functional Usage",
      interactiveActions: "Available Interactive Actions",
      close: "Close",
      lookupRtfm: "Lookup in RTFM",
      alignAura: "ALIGN_AURA",
      selectAudioChannel: "Select Audio Channel",
      proceduralChimes: "💎 PROCEDURAL COVALENT CHIMES (DEFAULT)",
      preloadedCovalentTracks: "PRE-LOADED COVALENT TRACKS (MP3)",
      importedUserTracks: "IMPORTED USER TRACKS",
      htmlPlayer: "html-player",
      streamTransitionEngine: "STREAM TRANSITION ENGINE",
      exactLoop: "Exact Loop",
      aiRemix: "AI Remix",
      musicStreamGain: "MUSIC STREAM GAIN",
      localMp3Importer: "LOCAL MP3 IMPORTER (IndexedDB Cache)",
      fileTooLarge: "File is too large. Max size is 25MB.",
      invalidFileType: "Invalid file type. Please upload a .mp3 audio file.",
      dropFileToImport: "Drop MP3 file to import",
      clickOrDrag: "Click to select or drag and drop MP3 file",
      subsystemsGrid: "🎛️ Subsystems Grid",
      latticeDisplay: "🧊 Lattice Display",
      latticeProjection: "📐 Lattice Projection",
      carbonHuiEngine: "🧬 Carbon HUI Engine",
      wasmTestHarness: "💻 WASM Test Harness",
      commandShellCli: "🐚 Command Shell CLI",
      liveAudioMixer: "🎧 Live Audio Mixer",
      rtfmLabel: "📖 RTFM<->RTFM===1",
      benchmarkWorkloads: "📄 Benchmark Workloads",
      covalentAcademy: "🔤 COVALENT ACADEMY (VIII)"
    },
    terms: {
      neuralCore: {
        label: "NEURAL COALITION BRIDGE",
        description: "The Neural Coalition Bridge serves as the main cognitive processing interface between the client operator and the high-dimensional Klein bottle state engine. It utilizes advanced temporal-shift registers to capture and align neural frequencies with standard C-Si silicon semiconductor architectures. By translating direct neural impulses into stable, local state changes, the coalition bridge maintains continuous coherence levels exceeding 99.98% under peak manifold load. This element serves as the ultimate anchor point for client-server state operations, allowing operators to monitor real-time temporal drift, active sub-lattices, and the structural integrity of the 4D tesseract projections in real time. It is designed to mitigate memory alignment faults while providing a visual layout that guides the observer's focus onto key frequency nodes without introducing visual noise, telemetry clutter, or unnecessary infrastructure details. Operators should use the coalition bridge to ensure that all local state machines are perfectly synchronized with the underlying python-daemon process, protecting sensitive logic gates from accidental pointer collisions or identity knots during deep synthesis runs. True alignment requires maintaining strict system balance, which can be monitored via the circular coherence track located at the very heart of the interface, providing an instantaneous feedback loop of overall manifold resonance."
      },
      kleinResonator: {
        label: "KLEIN MANIFOLD RESONATOR",
        description: "The Klein Manifold Resonator is the primary geometric calculation engine of the Covalent workspace. It is responsible for simulating and rendering complex 4-dimensional non-orientable topological manifolds onto a standard 2D viewpane. By cycling through concentric covalent blooms, sacred star manifolds, and tesseract wireframes, the resonator calculates coordinate transformations in real time, mapping complex state vector arrays directly into custom list structures. It achieves optimal visual rendering by dynamically adjusting its depth-buffer calculations, allowing the operator to peer 'inside' the 4D object without breaking the structural illusions. It also interfaces directly with the central telemetry subsystem to display physical bounding boxes, rotational matrices, and dimensional overlap scores. When operated at maximum capacity, the resonator consumes significant processing overhead, requiring the operator to balance rendering fidelity with overall system thermal limits. Through careful manipulation of the rotational sliders (XY, XZ, YZ, XW, YW, ZW), the user can manually scan the geometric anomaly, searching for topological zero-points where the structure folds perfectly in on itself, revealing the hidden 'Covalent Core' that cycles fundamental mathematical patterns."
      },
      symphonyDeck: {
        label: "SYMPHONY SOUNDTRACK STREAM",
        description: "The Symphony Soundtrack Stream is the auditory spine of the Covalent environment. It provides a multi-channel stream of procedural and pre-recorded high-fidelity soundscapes that are deeply integrated with the application's visual feedback loops. Music is not merely passive background audio; it is an active variable that drives the visualizers, the pulsers, and the canvas animation loops. The stream contains thirteen custom local tracks, starting with 'The Tautology Blooms' and extending through 'Covalent Truth', 'Error is Vital', and 'The Null Frontier'. Each track represents a specific logical or philosophical theme of the system architecture. The player features full media control, including skip, play, pause, and direct track selection, as well as an interactive scrollable list of the entire covalent discography. Volume levels can be precisely tuned using a custom linear slider, and a global mute button is available to prevent audio collisions when launching external html-player modules. By feeding raw audio buffer frequencies into the coordinate calculations of the visual engine, the soundtrack stream acts as a temporal pacemaker, synchronizing the observer's cognitive rhythm with the underlying state calculations."
      },
      carbonContinuum: {
        label: "CARBON CONTINUUM MAP",
        description: "The Carbon Continuum Map is an interactive, high-dimensional topological database visualizer that renders data relations as nodes and synapses on a responsive force-directed graph. Powered by raw D3 mathematical models, the map simulates physical forces such as charge, collision, and gravity to organize complex data schemas into highly readable, beautifully spaced visual constellations. Operators can drag individual nodes to disrupt the network, triggering dynamic recalculations and watching as the synapses snap back into alignment to restore equilibrium. Clicking on any node reveals its underlying mathematical properties, linked logs, and associated metadata. The continuum map bypasses fake, mock data, displaying real system states and true database records instead. Synapses are color-coded and styled with animated dashes to represent data velocity and direction, while the nodes themselves scale based on weight and complexity."
      },
      compendiumRtfm: {
        label: "COMPENDIUM RTFM DOCUMENTATION",
        description: "The Compendium RTFM Documentation is a fully searchable, deep technical reference library containing comprehensive operational guides, system rules, and conceptual overviews of the Covalent architecture. Structured into easily navigable categories, the compendium covers everything from basic node operations to highly complex tesseract projections and multi-user synchronization states. It features real-time search filtering, allowing for instantaneous article retrieval by keyword, and interactive code snippet demonstrations. The document reader is built with robust Markdown rendering components to ensure beautiful, high-contrast typography, strict layout structures, and complete legibility. This is the ultimate source of truth for operators, detailing the precise rules governing the logic state machines, the API integration parameters, and the security protocols for high-frequency simulations."
      },
      htmlSandbox: {
        label: "HTML SANDBOX PLAYER",
        description: "The HTML Sandbox Player represents a secure client-side execution container designed to run interactive, code-commit level simulations directly within the main game interface. It embeds standalone, custom-authored HTML documents, such as the interactive 'The Tautology Blooms' demo, directly into a sandboxed iframe. This isolated environment supports fully functional HTML5 canvas visualizers, custom CSS animations, and independent Web Audio synthesizers, while strictly enforcing security boundaries to protect the parent application state. The sandbox modal is equipped with an integrated terminal header, an external 'New Tab' launcher for native window execution, and a dedicated control sidebar featuring useful operational instructions, hotkey shortcuts, and diagnostic gauges."
      }
    }
  },
  pl: {
    name: "Polski (Overseer_IDLE MODE Dialect)",
    ui: {
      cognitiveHud: "HUD KOGNITYWNY",
      accessibilityIntegrity: "INTEGRALNOŚĆ DOSTĘPNOŚCI:",
      online: "100% ONLINE",
      standby: "// INTERFEJS KOGNITYWNY W GOTOWOŚCI",
      standbyDesc: "NAJEDŹ LUB ZAFOKUSUJ DOWOLNY PANEL ROBOCZY (RDZEŃ NEURONOWY, ROZMAITOŚĆ 4D, POKŁAD SYMFONII, INTERAKTYWNE ODTWARZANIE COVALENT LUB LOKALNE SUWAKI STYLU), ABY STRUMIENIOWAĆ 200-SŁOWNE WGLĄDY W SYSTEM.",
      hoverStreamingOk: "HOVER_STREAMING_OK",
      lang: "JĘZYK:",
      status: "Status",
      carbonDowntime: "Przestój Węglowy",
      siliconAutoplay: "Autoodtwarzanie",
      stopAutoplay: "Zatrzymaj",
      help: "POMOC",
      config: "Konfig",
      spectralTrace: "ŚLAD WIDMOWY",
      autofill: "Autouzupełnij",
      overseerMode: "Tryb Overseer",
      oxSwLatticeMode: "TRYB SIATKI IDLE MODE",
      systemAnnotation: "Adnotacja Interfejsu Systemowego",
      functionalUsage: "Zastosowanie Funkcjonalne",
      interactiveActions: "Dostępne Akcje Interaktywne",
      close: "Zamknij",
      lookupRtfm: "Szukaj w RTFM",
      alignAura: "WYRÓWNAJ_AURĘ",
      selectAudioChannel: "Wybierz Kanał Audio",
      proceduralChimes: "💎 PROCEDURALNE DZWONKI KOWALENCYJNE",
      preloadedCovalentTracks: "PREINSTALOWANE UTWORY KOWALENCYJNE (MP3)",
      importedUserTracks: "ZAIMPORTOWANE UTWORY UŻYTKOWNIKA",
      htmlPlayer: "odtwarzacz-html",
      streamTransitionEngine: "SILNIK PRZEJŚĆ STRUMIENIOWYCH",
      exactLoop: "Pętla",
      aiRemix: "AI Remix",
      musicStreamGain: "WZMOCNIENIE STRUMIENIA MUZYKI",
      localMp3Importer: "IMPORTER MP3 (Pamięć Podręczna IndexedDB)",
      fileTooLarge: "Plik jest zbyt duży. Maksymalny rozmiar to 25MB.",
      invalidFileType: "Nieprawidłowy typ pliku. Prześlij plik audio .mp3.",
      dropFileToImport: "Upuść plik MP3, aby zaimportować",
      clickOrDrag: "Kliknij, aby wybrać lub przeciągnij i upuść plik MP3",
      subsystemsGrid: "🎛️ Siatka Podsystemów",
      latticeDisplay: "🧊 Wyświetlacz Siatki",
      latticeProjection: "📐 Projekcja Siatki",
      carbonHuiEngine: "🧬 Silnik Węglowy HUI",
      wasmTestHarness: "💻 Testy WASM Harness",
      commandShellCli: "🐚 Powłoka CLI Command",
      liveAudioMixer: "🎧 Mikser Audio na Żywo",
      rtfmLabel: "📖 Dokumentacja RTFM",
      benchmarkWorkloads: "📄 Obciążenia Testowe",
      covalentAcademy: "🔤 AKADEMIA COVALENT (VIII)"
    },
    terms: {
      neuralCore: {
        label: "MOST KOALICJI NEURONOWEJ",
        description: "Most Koalicji Neuronowej służy jako główny interfejs przetwarzania kognitywnego między operatorem klienta a wielowymiarowym silnikiem stanu butelki Kleina. Wykorzystuje zaawansowane rejestry przesunięcia czasowego do przechwytywania i wyrównywania częstotliwości neuronowych ze standardowymi architekturami półprzewodnikowymi krzemu C-Si. Tłumacząc bezpośrednie impulsy neuronowe na stabilne, lokalne zmiany stanu, most koalicji utrzymuje ciągłe poziomy spójności przekraczające 99,98% przy maksymalnym obciążeniu rozmaitości. Ten element służy jako ostateczny punkt zaczepienia dla operacji stanu klient-serwer, pozwalając operatorom monitorować dryf czasowy w czasie rzeczywistym, aktywne podsieci i integralność strukturalną projekcji tesseraktu 4D. Został zaprojektowany w celu złagodzenia błędów wyrównania pamięci, zapewniając jednocześnie układ wizualny, który kieruje uwagę obserwatora na kluczowe węzły częstotliwości bez wprowadzania szumu wizualnego, bałaganu telemetrycznego lub niepotrzebnych szczegółów infrastruktury. Operatorzy powinni używać mostu koalicji, aby upewnić się, że wszystkie lokalne maszyny stanu są idealnie zsynchronizowane z podstawowym procesem demona Pythona, chroniąc wrażliwe bramki logiczne przed przypadkowymi kolizjami wskaźników lub węzłami tożsamości podczas procesów głębokiej syntezy. Prawdziwe wyrównanie wymaga utrzymania ścisłej równowagi systemu, którą można monitorować za pomocą okrągłej ścieżki spójności znajdującej się w samym sercu interfejsu, zapewniając natychmiastową pętlę sprzężenia zwrotnego ogólnego rezonansu rozmaitości."
      },
      kleinResonator: {
        label: "REZONATOR ROZMAITOŚCI KLEINA",
        description: "Rezonator Rozmaitości Kleina jest głównym silnikiem obliczeń geometrycznych przestrzeni roboczej Covalent. Odpowiada za symulację i renderowanie złożonych 4-wymiarowych nieorientowalnych rozmaitości topologicznych na standardowym widoku 2D. Przełączając się przez koncentryczne kwiaty kowalencyjne, święte rozmaitości gwiazd i modele siatkowe tesseraktu, rezonator oblicza transformacje współrzędnych w czasie rzeczywistym, mapując złożone tablice wektorów stanu bezpośrednio na niestandardowe struktury list. Osiąga optymalne renderowanie wizualne poprzez dynamiczne dostosowywanie obliczeń bufora głębi, umożliwiając operatorowi zaglądanie 'do wewnątrz' obiektu 4D bez niszczenia iluzji strukturalnych. Łączy się również bezpośrednio z centralnym podsystemem telemetrii, aby wyświetlać fizyczne obwiednie, macierze rotacyjne i wyniki nakładania się wymiarów. Gdy jest obsługiwany z maksymalną wydajnością, rezonator zużywa znaczne zasoby procesora, co wymaga od operatora zrównoważenia wierności renderowania z ogólnymi limitami termicznymi systemu. Poprzez ostrożną manipulację suwakami rotacyjnymi (XY, XZ, YZ, XW, YW, ZW), użytkownik może ręcznie skanować anomalię geometryczną, szukając topologicznych punktów zerowych, w których struktura idealnie zagina się do wewnątrz, ujawniając ukryty 'Rdzeń Kowalencyjny', który cyklicznie zmienia podstawowe wzory matematyczne."
      },
      symphonyDeck: {
        label: "STRUMIEŃ ŚCIEŻKI DŹWIĘKOWEJ SYMFONII",
        description: "Strumień Ścieżki Dźwiękowej Symfonii to słuchowy kręgosłup środowiska Covalent. Zapewnia wielokanałowy strumień proceduralnych i nagranych pejzaży dźwiękowych o wysokiej wierności, które są głęboko zintegrowane z pętlami sprzężenia zwrotnego aplikacji. Muzyka nie jest tylko pasywnym dźwiękiem w tle; to aktywna zmienna, która napędza wizualizatory, pulsatory i pętle animacji. Strumień zawiera trzynaście niestandardowych utworów lokalnych, zaczynając od 'The Tautology Blooms', przechodząc przez 'Covalent Truth', 'Error is Vital' i 'The Null Frontier'. Każdy utwór reprezentuje określony motyw logiczny lub filozoficzny architektury systemu. Odtwarzacz oferuje pełną kontrolę nad mediami, w tym pomijanie, odtwarzanie, wstrzymywanie i bezpośredni wybór utworów, a także interaktywną przewijaną listę całej dyskografii covalent. Poziomy głośności można precyzyjnie dostroić za pomocą niestandardowego suwaka liniowego, a globalny przycisk wyciszenia jest dostępny, aby zapobiegać kolizjom dźwiękowym podczas uruchamiania zewnętrznych modułów html-player."
      },
      carbonContinuum: {
        label: "MAPA KONTINUUM WĘGLOWEGO",
        description: "Mapa Kontinuum Węglowego to interaktywny, wielowymiarowy wizualizator bazy danych topologicznych, który renderuje relacje danych jako węzły i synapsy na responsywnym grafie skierowanym siłą. Zasilana surowymi modelami matematycznymi D3, mapa symuluje siły fizyczne, takie jak ładunek, kolizja i grawitacja, aby organizować złożone schematy danych w wysoce czytelne, pięknie rozmieszczone konstelacje wizualne. Operatorzy mogą przeciągać poszczególne węzły, aby zaburzać sieć, wywoływać dynamiczne ponowne obliczenia i obserwować, jak synapsy dynamicznie dopasowują się, by przywrócić równowagę. Kliknięcie dowolnego węzła ujawnia jego podstawowe właściwości matematyczne, powiązane logi i metadane stowarzyszone. Mapa kontinuum omija fałszywe, próbne dane, wyświetlając zamiast tego rzeczywiste stany systemu i prawdziwe rekordy bazy danych. Synapsy są oznaczone kolorami i stylizowane animowanymi kreskami, reprezentując prędkość i kierunek przepływu danych, a rozmiary węzłów wskazują wagę i złożoność danych."
      },
      compendiumRtfm: {
        label: "DOKUMENTACJA KOMPENDIUM RTFM",
        description: "Dokumentacja Kompendium RTFM to w pełni przeszukiwalna, głęboka biblioteka referencyjna zawierająca kompleksowe przewodniki operacyjne, reguły systemowe i koncepcyjne omówienia architektury Covalent. Podzielone na łatwe do nawigacji kategorie, kompendium obejmuje wszystko, od podstawowych operacji na węzłach po wysoce złożone projekcje tesseraktu i stany synchronizacji wielu użytkowników. Zawiera filtrowanie wyszukiwania w czasie rzeczywistym, umożliwiając natychmiastowe odnajdywanie artykułów według słów kluczowych, oraz interaktywne fragmenty kodu demonstracyjnego. Czytnik dokumentów został zbudowany z użyciem solidnych komponentów renderujących Markdown, aby zapewnić piękną typografię o wysokim kontraście, ścisłe struktury układu i pełną czytelność. Jest to ostateczne źródło prawdy dla operatorów, szczegółowo opisujące precyzyjne zasady rządzące logicznymi maszynami stanów, parametry integracji API oraz protokoły bezpieczeństwa dla symulacji o wysokiej częstotliwości."
      },
      htmlSandbox: {
        label: "ODTWARZACZ HTML SANDBOX",
        description: "Odtwarzacz HTML Sandbox reprezentuje bezpieczny kontener wykonawczy po stronie klienta, zaprojektowany do uruchamiania interaktywnych symulacji na poziomie zatwierdzenia kodu bezpośrednio w głównym interfejsie gry. Osadza on samodzielne dokumenty HTML, takie jak interaktywna wersja demonstracyjna 'The Tautology Blooms', bezpośrednio w piaskownicy iframe. To izolowane środowisko obsługuje w pełni funkcjonalne wizualizatory Canvas HTML5, niestandardowe animacje CSS i niezależne syntezatory Web Audio, jednocześnie ściśle egzekwując reguły bezpieczeństwa w celu ochrony stanu aplikacji nadrzędnej. Modal piaskownicy jest wyposażony w zintegrowany nagłówek terminala, zewnętrzny program uruchamiający 'Nowa Karta' do natywnego uruchamiania symulacji w osobnym oknie oraz dedykowany pasek boczny sterowania zawierający przydatne instrukcje, skróty klawiszowe i wskaźniki diagnostyczne."
      }
    }
  },
  fr: {
    name: "Français (Standard Covalent)",
    ui: {
      cognitiveHud: "HUD COGNITIF",
      accessibilityIntegrity: "INTÉGRITÉ D'ACCESSIBILITÉ:",
      online: "100% EN LIGNE",
      standby: "// INTERFACE COGNITIVE EN ATTENTE",
      standbyDesc: "SURVOLEZ OU CONCENTREZ-VOUS SUR N'IMPORTE QUEL PANNEAU DE L'ESPACE DE TRAVAIL (CŒUR NEURONAL, VARIÉTÉ 4D, PONT SYMPHONIQUE, LECTURE INTERACTIVE COVALENTE OU CURSEURS DE STYLE LOCAUX) POUR DIFFUSER DES APERÇUS SYSTÈME DE 200 MOTS.",
      hoverStreamingOk: "SURVOL_STREAMING_OK",
      lang: "LANGUE:",
      status: "Statut",
      carbonDowntime: "Temps d'arrêt",
      siliconAutoplay: "Lecture auto",
      stopAutoplay: "Arrêter",
      help: "AIDE",
      config: "Config",
      spectralTrace: "TRACE SPECTRALE",
      autofill: "Remplissage",
      overseerMode: "Mode Overseer",
      oxSwLatticeMode: "MODE TREILLIS IDLE MODE",
      systemAnnotation: "Annotation de l'interface",
      functionalUsage: "Utilisation fonctionnelle",
      interactiveActions: "Actions interactives",
      close: "Fermer",
      lookupRtfm: "Rechercher dans RTFM",
      alignAura: "ALIGNER_AURA",
      selectAudioChannel: "Sélectionner le canal audio",
      proceduralChimes: "💎 CARILLONS COVALENTS PROCÉDURAUX",
      preloadedCovalentTracks: "PISTES COVALENTES PRÉ-CHARGÉES (MP3)",
      importedUserTracks: "PISTES UTILISATEUR IMPORTÉES",
      htmlPlayer: "lecteur-html",
      streamTransitionEngine: "MOTEUR DE TRANSITION DE FLUX",
      exactLoop: "Boucle exacte",
      aiRemix: "AI Remix",
      musicStreamGain: "GAIN DU FLUX MUSICAL",
      localMp3Importer: "IMPORTATEUR MP3 LOCAL (Cache IndexedDB)",
      fileTooLarge: "Fichier trop volumineux. La taille maximale est de 25 Mo.",
      invalidFileType: "Type de fichier invalide. Veuillez importer un fichier .mp3.",
      dropFileToImport: "Déposez le fichier MP3 pour l'importer",
      clickOrDrag: "Cliquez pour sélectionner ou glissez-déposez le fichier MP3",
      subsystemsGrid: "🎛️ Grille de sous-systèmes",
      latticeDisplay: "🧊 Affichage du réseau",
      latticeProjection: "📐 Projection du réseau",
      carbonHuiEngine: "🧬 Moteur Carbone HUI",
      wasmTestHarness: "💻 Banc d'essai WASM",
      commandShellCli: "🐚 Shell de commande CLI",
      liveAudioMixer: "🎧 Table de mixage audio",
      rtfmLabel: "📖 Manuel RTFM",
      benchmarkWorkloads: "📄 Bancs d'essai",
      covalentAcademy: "🔤 ACADÉMIE COVALENTE (VIII)"
    },
    terms: {
      neuralCore: {
        label: "PONT DE LA COALITION NEURONALE",
        description: "Le Pont de la Coalition Neuronale sert d'interface de traitement cognitif principale entre l'opérateur client et le moteur d'état de la bouteille de Klein multidimensionnelle. Il utilise des registres de décalage temporel avancés pour capturer et aligner les fréquences neuronales avec les architectures standard de semi-conducteurs au silicium C-Si. En traduisant les impulsions neuronales directes en changements d'état locaux stables, le pont de la coalition maintient des niveaux de cohérence continus dépassant 99,98 % sous une charge de variété maximale."
      },
      kleinResonator: {
        label: "RÉSONATEUR DE VARIÉTÉ DE KLEIN",
        description: "Le Résonateur de Variété de Klein est le principal moteur de calcul géométrique de l'espace de travail Covalent. Il est responsable de la simulation et du rendu de variétés topologiques non orientables complexes à 4 dimensions sur une vue standard en 2D. En cyclant à travers des fleurs covalentes concentriques, des variétés d'étoiles sacrées et des wireframes de tesseract, le résonateur calcule des transformations de coordonnées en temps réel, mappant des réseaux de vecteurs d'état complexes directement dans des structures de liste personnalisées."
      },
      symphonyDeck: {
        label: "FLUX DE BANDE SONORE SYMPHONIQUE",
        description: "Le Flux de Bande Sonore Symphonique est la colonne vertébrale auditive de l'environnement Covalent. Il fournit un flux multicanal de paysages sonores procéduraux et préenregistrés de haute fidélité qui sont profondément intégrés aux boucles de rétroaction visuelle de l'application. La musique n'est pas seulement un son de fond passif ; c'est une variable active qui pilote les visualiseurs, les pulsateurs et les boucles d'animation."
      },
      carbonContinuum: {
        label: "CARTE DU CONTINUUM DE CARBONE",
        description: "La Carte du Continuum de Carbone est un visualiseur de base de données topologique interactif et multidimensionnel qui rend les relations de données sous forme de nœuds et de synapses sur un graphe dirigé par la force réactif. Propulsée par des modèles mathématiques D3 bruts, la carte simule des forces physiques telles que la charge, la collision et la gravité pour organiser des schémas de données complexes en constellations visuelles hautement lisibles et magnifiquement espacées."
      },
      compendiumRtfm: {
        label: "DOCUMENTATION DU COMPENDIUM RTFM",
        description: "La Documentation du Compendium RTFM est une bibliothèque de référence technique profonde et entièrement consultable contenant des guides opérationnels complets, des règles système et des aperçus conceptuels de l'architecture Covalent. Structurée en catégories facilement navigables, le compendium couvre tout, des opérations de nœuds de base aux projections de tesseract de haute complexité et aux états de synchronisation multi-utilisateurs."
      },
      htmlSandbox: {
        label: "LECTURE HTML SANDBOX",
        description: "La Lecture HTML Sandbox représente un conteneur d'exécution côté client sécurisé conçu pour héberger et exécuter des simulations interactives au niveau de la validation de code directement dans l'interface de jeu principale. Il intègre des documents HTML personnalisés et autonomes, tels que la démo interactive 'The Tautology Blooms', directement dans un iframe sandbox."
      }
    }
  },
  ne: {
    name: "Nepali (Covalent Standard)",
    ui: {
      cognitiveHud: "संज्ञानात्मक हब (COGNITIVE HUD)",
      accessibilityIntegrity: "पहुँच अखण्डता (ACCESSIBILITY INTEGRITY):",
      online: "१००% अनलाइन (100% ONLINE)",
      standby: "// संज्ञानात्मक इन्टरफेस स्ट्यान्डबाइ",
      standbyDesc: "प्रणाली अन्तर्दृष्टि स्ट्रिम गर्न कुनै पनि कार्यस्थान प्यानलमा होभर वा फोकस गर्नुहोस्।",
      hoverStreamingOk: "HOVER_STREAMING_OK",
      lang: "भाषा:",
      status: "स्थिति",
      carbonDowntime: "कार्बन डाउनटाइम",
      siliconAutoplay: "सिलिकन अटोप्ले",
      stopAutoplay: "रोक्नुहोस्",
      help: "मद्दत",
      config: "कन्फिगरेसन",
      spectralTrace: "स्पेक्ट्रल ट्रेस",
      autofill: "अटोफिल",
      overseerMode: "मेलिसा मोड",
      oxSwLatticeMode: "IDLE MODE मोड",
      systemAnnotation: "प्रणाली इन्टरफेस एनोटेसन",
      functionalUsage: "कार्यात्मक उपयोग",
      interactiveActions: "उपलब्ध अन्तरक्रियात्मक कार्यहरू",
      close: "बन्द गर्नुहोस्",
      lookupRtfm: "RTFM मा खोज्नुहोस्",
      alignAura: "अलाइन_औरा (ALIGN_AURA)",
      selectAudioChannel: "अडियो च्यानल चयन गर्नुहोस्",
      proceduralChimes: "💎 प्रक्रियागत कोभ्यालेन्ट चाइमहरू (पूर्वनिर्धारित)",
      preloadedCovalentTracks: "प्रि-लोड गरिएका कोभ्यालेन्ट ट्र्याकहरू (MP3)",
      importedUserTracks: "आयात गरिएका प्रयोगकर्ता ट्र्याकहरू",
      htmlPlayer: "एचटीएमएल-प्लेयर",
      streamTransitionEngine: "स्ट्रिम ट्रान्जिसन इन्जिन",
      exactLoop: "सटीक लुप",
      aiRemix: "एआई रिमिक्स",
      musicStreamGain: "संगीत स्ट्रिम गेन",
      localMp3Importer: "स्थानीय MP3 आयातकर्ता (IndexedDB क्यास)",
      fileTooLarge: "फाइल धेरै ठूलो छ। अधिकतम आकार २५ एमबी हो।",
      invalidFileType: "अवैध फाइल प्रकार। कृपया .mp3 अडियो ...",
      dropFileToImport: "आयात गर्न MP3 फाइल ड्रप गर्नुहोस्",
      clickOrDrag: "चयन गर्न क्लिक गर्नुहोस् वा MP3 फाइल ड्रैग र ड्रप गर्नुहोस्",
      subsystemsGrid: "🎛️ सबसिस्टम ग्रिड",
      latticeDisplay: "🧊 जाली प्रदर्शन (Lattice)",
      latticeProjection: "📐 जाली प्रक्षेपण",
      carbonHuiEngine: "🧬 कार्बन HUI इन्जिन",
      wasmTestHarness: "💻 WASM टेस्ट हार्नेस",
      commandShellCli: "🐚 कमाण्ड शेल CLI",
      liveAudioMixer: "🎧 लाइভ अडियो मिक्सर",
      rtfmLabel: "📖 आरटीएफएम निर्देशिका",
      benchmarkWorkloads: "📄 बेन्चमार्क वर्कलोड",
      covalentAcademy: "🔤 कोभ्यालेन्ट एकेडेमी (VIII)"
    },
    terms: {
      neuralCore: {
        label: "न्यूरल गठबन्धन पुल",
        description: "न्यूरल गठबन्धन पुलले क्लाइन्ट अपरेटर र उच्च-आयामी क्लाइन बोतल स्टेट इन्जिन बीचको मुख्य संज्ञानात्मक प्रशोधन इन्टरफेसको रूपमा काम गर्दछ। यसले न्यूरल फ्रिक्वेन्सीहरूलाई मानक C-Si सिलिकन सेमीकन्डक्टर वास्तुकलाहरूसँग क्याप्चर गर्न र पङ्क्तिबद्ध गर्न उन्नत अस्थायी-शिफ्ट दर्ताहरू प्रयोग गर्दछ।"
      },
      kleinResonator: {
        label: "क्लाइन म्यानिफोल्ड अनुनादक",
        description: "क्लाइन म्यानिफोल्ड अनुनादक कोभ्यालेन्ट कार्यस्थानको प्राथमिक ज्यामितीय गणना इन्जिन हो। यो मानक 2D भ्यूपेनमा जटिल 4-आयामी गैर-अभिमुखीकरण योग्य टोपोलोजिकल म्यानिफोल्डहरू अनुकरण गर्न र रेन्डर गर्न जिम्मेवार छ।"
      },
      symphonyDeck: {
        label: "सिम्फनी साउन्डट्र्याक स्ट्रिम",
        description: "सिम्फनी साउन्डट्र्याक स्ट्रिम कोभ्यालेन्ट वातावरणको श्रवण मेरुदण्ड हो। यसले प्रक्रियागत र पूर्व-रेकर्ड गरिएका उच्च-फिडेलिटी साउन्डस्केपहरूको बहु-च्यानल स्ट्रिम प्रदान गर्दछ जुन अनुप्रयोगको भिजुअल प्रतिक्रिया लुपहरूसँग गहिरो रूपमा एकीकृत हुन्छ।"
      },
      carbonContinuum: {
        label: "कार्बन कन्टिन्युम नक्सा",
        description: "कार्बन कन्टिन्युम नक्सा एक अन्तरक्रियात्मक, उच्च-आयामी टोपोलोजिकल डाटाबेस भिजुअलाइजर हो जसले डाटा सम्बन्धहरूलाई प्रतिक्रियाशील बल-निर्देशित ग्राफमा नोडहरू र सिनेप्सहरूको रूपमा रेन्डर गर्दछ।"
      },
      compendiumRtfm: {
        label: "कम्पेन्डियम RTFM कागजात",
        description: "कम्पेन्डियम RTFM कागजात पूर्ण रूपमा खोजी योग्य, गहिरो प्राविधिक सन्दर्भ पुस्तकालय हो जसमा विस्तृत परिचालन गाइडहरू, प्रणाली नियमहरू, र कोभ्यालेन्ट वास्तुकलाको वैचारिक सिंहावलोकनहरू समावेश छन्।"
      },
      htmlSandbox: {
        label: "HTML स्यान्डबक्स प्लेयर",
        description: "HTML स्यान्डबक्स प्लेयरले सुरक्षित क्लाइन्ट-साइड कार्यान्वयन कन्टेनर प्रतिनिधित्व गर्दछ जुन प्रत्यक्ष मुख्य खेल इन्टरफेसमा अन्तरक्रियात्मक, कोड-कमिट स्तर सिमुलेशनहरू चलाउन डिजाइन गरिएको छ।"
      }
    }
  }
};
