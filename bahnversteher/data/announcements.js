// Authentic Deutsche Bahn Announcements for Station Simulator, Chunk Builder & Listening Drills

window.BahnData = window.BahnData || {};

window.BahnData.ANNOUNCEMENTS = [
  // ========================
  // BAHNHOF (STATION PA)
  // ========================
  {
    id: 'a-station-delay-1',
    mode: 'station',
    title: 'ICE Delay (Operational)',
    chime: 'db-chime',
    board: {
      train: 'ICE 572',
      destination: 'München Hbf',
      via: 'Frankfurt(M) Flughafen – Mannheim – Stuttgart',
      time: '14:12',
      platform: '4',
      delay: '+20',
      status: 'ca. 20 Min. später'
    },
    text: 'Information zu ICE 572 nach München Hauptbahnhof über Frankfurt Flughafen und Mannheim, planmäßige Abfahrt 14 Uhr 12: heute circa 20 Minuten später. Grund dafür sind Verzögerungen im Betriebsablauf. Wir bitten um Entschuldigung.',
    english: 'Information regarding ICE 572 to Munich Central via Frankfurt Airport and Mannheim, scheduled departure 14:12: today approximately 20 minutes later. The reason for this is operational delays. We apologize for the inconvenience.',
    chunks: [
      { phrase: 'Information zu ICE 572 nach München Hauptbahnhof', role: 'opening', meaning: 'Info about ICE 572 to Munich Central' },
      { phrase: 'planmäßige Abfahrt 14 Uhr 12', role: 'opening', meaning: 'scheduled departure at 14:12' },
      { phrase: 'heute circa 20 Minuten später', role: 'event', meaning: 'approx. 20 minutes late today' },
      { phrase: 'Grund dafür sind Verzögerungen im Betriebsablauf', role: 'reason', meaning: 'reason: general operational delays' },
      { phrase: 'Wir bitten um Entschuldigung', role: 'action', meaning: 'we apologize' }
    ],
    question: 'What is happening to ICE 572 to Munich?',
    options: [
      'It is cancelled completely.',
      'It is delayed by about 20 minutes.',
      'It departs 20 minutes earlier from Platform 2.',
      'It is running in reversed carriage order.'
    ],
    correctIndex: 1,
    explanation: '"heute circa 20 Minuten später" means ~20 minutes late. "Verzögerungen im Betriebsablauf" is DB\'s standard phrase for general operational congestion.'
  },
  {
    id: 'a-station-gleiswechsel-1',
    mode: 'station',
    title: 'Sudden Platform Change',
    chime: 'db-chime',
    board: {
      train: 'ICE 1024',
      destination: 'Berlin Ostbahnhof',
      via: 'Göttingen – Braunschweig – Berlin Hbf',
      time: '11:45',
      platform: '2',
      newPlatform: '7',
      delay: '+5',
      status: 'Heute von Gleis 7'
    },
    text: 'Achtung am Gleis 2! Information zu ICE 1024 nach Berlin Ostbahnhof, Abfahrt 11 Uhr 45: Dieser Zug fährt heute abweichend von Gleis 7. Ich wiederhole: ICE 1024 nach Berlin heute von Gleis 7.',
    english: 'Attention at platform 2! Information regarding ICE 1024 to Berlin Ostbahnhof, departure 11:45: This train departs today instead from platform 7. I repeat: ICE 1024 to Berlin today from platform 7.',
    chunks: [
      { phrase: 'Achtung am Gleis 2!', role: 'opening', meaning: 'Attention on platform 2!' },
      { phrase: 'Information zu ICE 1024 nach Berlin Ostbahnhof', role: 'opening', meaning: 'Info regarding ICE 1024 to Berlin Ostbahnhof' },
      { phrase: 'fährt heute abweichend von Gleis 7', role: 'event', meaning: 'departs today from platform 7 instead' }
    ],
    question: 'If you are waiting at Platform 2 for ICE 1024, what should you do?',
    options: [
      'Stay on Platform 2; the train is just 7 minutes late.',
      'Go immediately to Platform 7.',
      'Take a replacement bus outside the station.',
      'Wait for the train on Platform 10.'
    ],
    correctIndex: 1,
    explanation: '"fährt heute abweichend von Gleis 7" is your alert to move immediately from Gleis 2 to Gleis 7.'
  },
  {
    id: 'a-station-wagenreihung',
    mode: 'station',
    title: 'Reversed Carriage Order',
    chime: 'db-chime',
    board: {
      train: 'ICE 704',
      destination: 'Hamburg-Altona',
      via: 'Köln – Düsseldorf – Essen – Münster',
      time: '16:05',
      platform: '5',
      delay: '0',
      status: 'Umgekehrte Wagenreihung'
    },
    text: 'Gleis 5, Einfahrt ICE 704 nach Hamburg-Altona, Abfahrt 16 Uhr 05. Vorsicht bei der Einfahrt! Achtung: Dieser Zug verkehrt heute in umgekehrter Wagenreihung. Die erste Klasse befindet sich in den Abschnitten F und G.',
    english: 'Platform 5, ICE 704 to Hamburg-Altona arriving, departure 16:05. Stand clear as the train enters! Attention: This train is running today in reversed carriage order. First class is located in sections F and G.',
    chunks: [
      { phrase: 'Gleis 5, Einfahrt ICE 704 nach Hamburg-Altona', role: 'opening', meaning: 'Platform 5, ICE 704 arriving' },
      { phrase: 'Vorsicht bei der Einfahrt!', role: 'action', meaning: 'Stand clear as the train enters!' },
      { phrase: 'verkehrt heute in umgekehrter Wagenreihung', role: 'event', meaning: 'running in reversed carriage order today' },
      { phrase: 'in den Abschnitten F und G', role: 'action', meaning: 'in platform sections F and G' }
    ],
    question: 'You have a 1st class reservation or normally wait in Section A. What changed?',
    options: [
      'First class is cancelled today.',
      'The train stops at Platform 7 instead of 5.',
      'The coach order is flipped; 1st class is now in sections F and G.',
      'The train is split into two halves.'
    ],
    correctIndex: 2,
    explanation: '"in umgekehrter Wagenreihung" means the train is turned around—walk to the opposite end of the platform (sections F and G).'
  },
  {
    id: 'a-station-ausfall-sev',
    mode: 'station',
    title: 'Cancellation & Replacement Bus',
    chime: 'db-chime',
    board: {
      train: 'RE 1',
      destination: 'Magdeburg Hbf',
      via: 'Potsdam – Brandenburg',
      time: '17:22',
      platform: '3',
      delay: 'Ausfall',
      status: 'Fällt aus / SEV'
    },
    text: 'Information zu RE 1 nach Magdeburg Hauptbahnhof, Abfahrt 17 Uhr 22: Dieser Zug fällt heute zwischen Potsdam und Brandenburg leider aus. Grund dafür ist eine Streckensperrung wegen Bauarbeiten. Ein Schienenersatzverkehr mit Bussen ist am Bahnhofsvorplatz eingerichtet.',
    english: 'Information regarding RE 1 to Magdeburg Central, departure 17:22: This train is unfortunately cancelled today between Potsdam and Brandenburg. The reason is a line closure due to construction work. A rail replacement bus service is set up at the station forecourt.',
    chunks: [
      { phrase: 'Information zu RE 1 nach Magdeburg Hauptbahnhof', role: 'opening', meaning: 'Info about RE 1 to Magdeburg' },
      { phrase: 'fällt heute zwischen Potsdam und Brandenburg leider aus', role: 'event', meaning: 'cancelled today between Potsdam and Brandenburg' },
      { phrase: 'Grund dafür ist eine Streckensperrung wegen Bauarbeiten', role: 'reason', meaning: 'reason: route closure due to construction' },
      { phrase: 'Ein Schienenersatzverkehr mit Bussen ist am Bahnhofsvorplatz eingerichtet', role: 'action', meaning: 'replacement buses are waiting at the front square' }
    ],
    question: 'How do you travel between Potsdam and Brandenburg?',
    options: [
      'Take RE 1 as usual from Platform 3.',
      'Go to the station forecourt and take the replacement bus (SEV).',
      'Wait 22 minutes for the same train.',
      'Board the rear half of the train only.'
    ],
    correctIndex: 1,
    explanation: '"fällt zwischen X und Y aus" = partial cancellation, and "Schienenersatzverkehr mit Bussen ... am Bahnhofsvorplatz" = go to the front station square for the replacement bus.'
  },
  {
    id: 'a-station-zugdurchfahrt',
    mode: 'station',
    title: 'Non-Stop Express Passing Through',
    chime: 'warning',
    board: {
      train: 'ICE Sprinter',
      destination: 'Durchfahrt',
      via: 'Kein Halt',
      time: '--:--',
      platform: '1',
      delay: '',
      status: 'Zugdurchfahrt!'
    },
    text: 'Achtung an Gleis 1: Zugdurchfahrt! Bitte treten Sie von der Bahnsteigkante zurück und halten Sie Gepäck und Kinderwagen fest.',
    english: 'Attention at platform 1: Non-stop train passing through! Please step back from the platform edge and hold onto luggage and strollers.',
    chunks: [
      { phrase: 'Achtung an Gleis 1:', role: 'opening', meaning: 'Attention at platform 1:' },
      { phrase: 'Zugdurchfahrt!', role: 'event', meaning: 'Train passing through without stopping!' },
      { phrase: 'Bitte treten Sie von der Bahnsteigkante zurück', role: 'action', meaning: 'Please step back from the platform edge' }
    ],
    question: 'Should you get ready to board this train on Platform 1?',
    options: [
      'Yes, run to the doors quickly.',
      'No! A fast train is rushing past without stopping—step back from the edge.',
      'Yes, but only the front carriages.',
      'No, Platform 1 is closed all day.'
    ],
    correctIndex: 1,
    explanation: '"Zugdurchfahrt" means a non-stop train is speeding past the platform. Step behind the white line!'
  },
  {
    id: 'a-station-zugteilung',
    mode: 'station',
    title: 'Train Splitting (Flügelung)',
    chime: 'db-chime',
    board: {
      train: 'ICE 652',
      destination: 'Bremen / Oldenburg',
      via: 'Hamm(Westf) – Münster',
      time: '13:30',
      platform: '8',
      delay: '0',
      status: 'Zug wird geteilt'
    },
    text: 'Gleis 8, Einfahrt ICE 652 nach Bremen und Oldenburg, Abfahrt 13 Uhr 30. Achtung: Dieser Zug wird heute in Hamm geteilt. Der vordere Zugteil fährt weiter nach Bremen Hauptbahnhof, der hintere Zugteil fährt nach Oldenburg. Bitte achten Sie auf die Wagenstandsanzeiger.',
    english: 'Platform 8, ICE 652 arriving to Bremen and Oldenburg, departure 13:30. Attention: This train will be split today in Hamm. The front section continues to Bremen Central, the rear section goes to Oldenburg. Please check the carriage indicators.',
    chunks: [
      { phrase: 'Dieser Zug wird heute in Hamm geteilt', role: 'event', meaning: 'This train is split today in Hamm' },
      { phrase: 'Der vordere Zugteil fährt weiter nach Bremen', role: 'event', meaning: 'The front half continues to Bremen' },
      { phrase: 'der hintere Zugteil fährt nach Oldenburg', role: 'event', meaning: 'the rear half goes to Oldenburg' }
    ],
    question: 'You want to travel to Oldenburg. Which part of the train must you board?',
    options: [
      'The front section (vordere Zugteil)',
      'The rear section (hintere Zugteil)',
      'Either section, they both go to Oldenburg.',
      'You have to change to a bus in Hamm.'
    ],
    correctIndex: 1,
    explanation: '"der hintere Zugteil fährt nach Oldenburg" — rear section goes to Oldenburg; front section goes to Bremen.'
  },

  // ========================
  // ICE / FERNVERKEHR (ONBOARD)
  // ========================
  {
    id: 'a-ice-welcome-bistro',
    mode: 'ice',
    title: 'ICE Welcome + Bistro & Quiet Zone',
    chime: 'db-chime',
    board: {
      train: 'ICE 612',
      destination: 'Köln Hbf',
      via: 'Mannheim – Frankfurt Flughafen',
      time: '09:15',
      platform: 'Onboard',
      delay: '0',
      status: 'Planmäßig'
    },
    text: 'Meine Damen und Herren, wir begrüßen Sie recht herzlich an Bord unseres ICE 612 auf der Fahrt nach Köln Hauptbahnhof. Unser Bordbistro in Wagen 26 ist für Sie geöffnet. Bitte beachten Sie, dass Sie sich in Wagen 28 im Ruhebereich befinden, und vermeiden Sie dort Telefonate. Wir wünschen Ihnen eine angenehme Fahrt.',
    english: 'Ladies and gentlemen, we warmly welcome you aboard our ICE 612 on the journey to Cologne Central. Our onboard bistro in carriage 26 is open for you. Please note that in carriage 28 you are in the quiet zone and avoid phone calls there. We wish you a pleasant journey.',
    chunks: [
      { phrase: 'Meine Damen und Herren,', role: 'opening', meaning: 'Ladies and gentlemen,' },
      { phrase: 'wir begrüßen Sie recht herzlich an Bord unseres ICE 612', role: 'opening', meaning: 'we warmly welcome you aboard our ICE 612' },
      { phrase: 'Unser Bordbistro in Wagen 26 ist für Sie geöffnet', role: 'action', meaning: 'Our onboard bistro in coach 26 is open' },
      { phrase: 'dass Sie sich in Wagen 28 im Ruhebereich befinden', role: 'action', meaning: 'that carriage 28 is the quiet zone' }
    ],
    question: 'Where can you buy coffee, and what rule applies in Coach 28?',
    options: [
      'Bistro is closed; Coach 28 is the family area.',
      'Bistro is in Coach 26; Coach 28 is the quiet zone (no phone calls).',
      'Bistro is in Coach 28; Coach 26 is 1st class only.',
      'No food service today due to a staff shortage.'
    ],
    correctIndex: 1,
    explanation: '"Bordbistro in Wagen 26 ist geöffnet" and "Wagen 28 im Ruhebereich, vermeiden Sie dort Telefonate".'
  },
  {
    id: 'a-ice-connections',
    mode: 'ice',
    title: 'ICE Arrival & Onward Connections',
    chime: 'db-chime',
    board: {
      train: 'ICE 202',
      destination: 'Hannover Hbf',
      via: 'Nächster Halt: Kassel-Wilhelmshöhe',
      time: '15:40',
      platform: 'Onboard',
      delay: '+10',
      status: 'Nächster Halt: Kassel'
    },
    text: 'Liebe Fahrgäste, wir erreichen in wenigen Minuten Kassel-Wilhelmshöhe. Ausstieg in Fahrtrichtung rechts. Ihre nächsten Anschlüsse: ICE 594 nach Berlin Hauptbahnhof, Abfahrt 15 Uhr 52 von Gleis 3 direkt gegenüber, sowie der RE 2 nach Erfurt, Abfahrt 16 Uhr 04 von Gleis 7. Bitte achten Sie beim Aussteigen auf die Lücke zwischen Zug und Bahnsteigkante.',
    english: 'Dear passengers, in a few minutes we will arrive at Kassel-Wilhelmshöhe. Exit on the right in the direction of travel. Your next connections: ICE 594 to Berlin Central, departing 15:52 from platform 3 directly opposite, as well as RE 2 to Erfurt, departing 16:04 from platform 7. Please mind the gap between train and platform edge.',
    chunks: [
      { phrase: 'wir erreichen in wenigen Minuten Kassel-Wilhelmshöhe', role: 'opening', meaning: 'we arrive in Kassel-Wilhelmshöhe in a few minutes' },
      { phrase: 'Ausstieg in Fahrtrichtung rechts', role: 'action', meaning: 'Exit on the right in travel direction' },
      { phrase: 'Ihre nächsten Anschlüsse:', role: 'action', meaning: 'Your next connections:' },
      { phrase: 'von Gleis 3 direkt gegenüber', role: 'action', meaning: 'from platform 3 directly opposite' }
    ],
    question: 'Which side do the doors open on, and where is the train to Berlin?',
    options: [
      'Left side; Berlin train is on Platform 7.',
      'Right side; Berlin train is on Platform 3 directly across the same platform.',
      'Right side; Berlin train is cancelled.',
      'Left side; Berlin train is on Platform 3.'
    ],
    correctIndex: 1,
    explanation: '"Ausstieg in Fahrtrichtung rechts" = right side. ICE 594 to Berlin leaves from "Gleis 3 direkt gegenüber" (directly opposite).'
  },
  {
    id: 'a-ice-reroute-zugbindung',
    mode: 'ice',
    title: 'ICE Reroute, Skipped Stop & Ticket Rule',
    chime: 'db-chime',
    board: {
      train: 'ICE 774',
      destination: 'Frankfurt(M) Hbf',
      via: 'Ohne Halt in Fulda',
      time: '18:10',
      platform: 'Onboard',
      delay: '+35',
      status: 'Umleitung / Zugbindung aufgehoben'
    },
    text: 'Sehr geehrte Fahrgäste, leider eine wichtige Information zu unserem Fahrtverlauf. Wegen eines Notarzteinsatzes auf der Strecke wird unser Zug heute umgeleitet und fährt ohne Halt in Fulda. Reisende nach Fulda steigen bitte in Würzburg aus und nutzen dort die nächstmögliche Verbindung. Ihre Zugbindung ist aufgehoben. Wir bitten um Ihr Verständnis.',
    english: 'Dear passengers, unfortunately an important update on our route. Due to an emergency medical response on the line, our train is rerouted today and runs without stopping in Fulda. Passengers for Fulda please get off in Würzburg and take the next possible connection there. Your train-specific ticket restriction is lifted. We ask for your understanding.',
    chunks: [
      { phrase: 'Wegen eines Notarzteinsatzes auf der Strecke', role: 'reason', meaning: 'Due to a medical emergency on the line' },
      { phrase: 'wird unser Zug heute umgeleitet', role: 'event', meaning: 'our train is rerouted today' },
      { phrase: 'und fährt ohne Halt in Fulda', role: 'event', meaning: 'and runs without stopping in Fulda' },
      { phrase: 'Ihre Zugbindung ist aufgehoben', role: 'action', meaning: 'Your Sparpreis train restriction is lifted' }
    ],
    question: 'You bought a cheap Sparpreis ticket to Fulda. What should you do?',
    options: [
      'Stay on the train until Frankfurt; it will stop in Fulda later.',
      'Get off in Würzburg and take any next train to Fulda—your Sparpreis ticket is now flexible.',
      'Buy a brand new full-price ticket in Würzburg.',
      'Wait in the Bordbistro for a replacement bus.'
    ],
    correctIndex: 1,
    explanation: '"ohne Halt in Fulda" = skips Fulda. "steigen bitte in Würzburg aus" + "Ihre Zugbindung ist aufgehoben" = your Sparpreis ticket works on the next train.'
  },
  {
    id: 'a-ice-reservations-void',
    mode: 'ice',
    title: 'Missing Coaches & Cancelled Reservations',
    chime: 'db-chime',
    board: {
      train: 'ICE 901',
      destination: 'Stuttgart Hbf',
      via: 'Frankfurt – Mannheim',
      time: '10:02',
      platform: 'Onboard',
      delay: '+8',
      status: 'Reservierungen entfallen'
    },
    text: 'Liebe Fahrgäste, aufgrund eines kurzfristigen Fahrzeugtauschs verkehrt unser Zug heute ohne die Wagen 21 und 22. Zudem entfallen heute leider alle Sitzplatzreservierungen. Bitte nehmen Sie auf jedem freien Platz Platz. Wir bitten die Unannehmlichkeiten zu entschuldigen.',
    english: 'Dear passengers, due to a short-notice train swap, our train is running today without carriages 21 and 22. In addition, all seat reservations are unfortunately void today. Please sit in any free seat. We apologize for the inconvenience.',
    chunks: [
      { phrase: 'aufgrund eines kurzfristigen Fahrzeugtauschs', role: 'reason', meaning: 'due to a short-notice vehicle swap' },
      { phrase: 'verkehrt unser Zug heute ohne die Wagen 21 und 22', role: 'event', meaning: 'train runs without coaches 21 and 22 today' },
      { phrase: 'entfallen heute leider alle Sitzplatzreservierungen', role: 'event', meaning: 'all seat reservations are cancelled today' }
    ],
    question: 'Someone says you are sitting in their reserved seat in Coach 24. Why might reservations not apply?',
    options: [
      'Reservations are only valid in 1st class.',
      'All seat reservations are cancelled today because of a train swap.',
      'Coach 24 is the Bordbistro.',
      'Reservations only start after Mannheim.'
    ],
    correctIndex: 1,
    explanation: '"entfallen heute leider alle Sitzplatzreservierungen" means nobody has reserved seats today—free seating.'
  },

  // ========================
  // REGIONAL (RE / RB)
  // ========================
  {
    id: 'a-re-stellwerk',
    mode: 'regional',
    title: 'Signal Box Disruption & Early Termination',
    chime: 'db-chime',
    board: {
      train: 'RE 9',
      destination: 'Aachen Hbf',
      via: 'Köln – Düren',
      time: '19:15',
      platform: 'Onboard',
      delay: '+25',
      status: 'Endet vorzeitig'
    },
    text: 'Sehr geehrte Fahrgäste, eine Durchsage zum weiteren Fahrtverlauf: Aufgrund einer Stellwerkstörung in Düren endet dieser Zug heute vorzeitig hier in Köln Hauptbahnhof. Bitte alle aussteigen! Nutzen Sie für die Weiterfahrt nach Aachen bitte die Züge des Nahverkehrs auf den Gleisen 6 und 8.',
    english: 'Dear passengers, an announcement about our onward route: Due to a signal-box fault in Düren, this train terminates early today here at Cologne Central. Everyone please get off! For onward travel to Aachen, please use regional trains on platforms 6 and 8.',
    chunks: [
      { phrase: 'Aufgrund einer Stellwerkstörung in Düren', role: 'reason', meaning: 'Due to a signal-box malfunction in Düren' },
      { phrase: 'endet dieser Zug heute vorzeitig hier in Köln Hauptbahnhof', role: 'event', meaning: 'this train ends early here in Cologne Central' },
      { phrase: 'Bitte alle aussteigen!', role: 'action', meaning: 'Everyone please exit!' },
      { phrase: 'Nutzen Sie ... bitte die Züge des Nahverkehrs', role: 'action', meaning: 'Please use regional trains' }
    ],
    question: 'What must you do when the train stops in Köln Hauptbahnhof?',
    options: [
      'Stay seated for 25 minutes until the signal box is fixed.',
      'Get off the train and switch to regional trains on Platforms 6 or 8.',
      'Walk to the front coach only.',
      'Wait for a replacement bus inside the train.'
    ],
    correctIndex: 1,
    explanation: '"endet dieser Zug heute vorzeitig ... Bitte alle aussteigen!" means the train goes no further—exit and change platforms.'
  },
  {
    id: 'a-re-stop-skipped',
    mode: 'regional',
    title: 'Skipped Stop + Replacement Stop',
    chime: 'db-chime',
    board: {
      train: 'RE 5',
      destination: 'Koblenz Hbf',
      via: 'Bonn – Remagen',
      time: '12:50',
      platform: 'Onboard',
      delay: '+12',
      status: 'Halt entfällt'
    },
    text: 'Liebe Fahrgäste, wegen einer Weichenstörung fährt unser Zug heute auf einer anderen Strecke. Der Halt in Bonn-Beuel entfällt heute. Ersatzhalt ist Bonn Hauptbahnhof. Ausstieg dort in Fahrtrichtung links.',
    english: 'Dear passengers, due to a track-switch fault, our train is taking a different route today. The stop in Bonn-Beuel is skipped today. The replacement stop is Bonn Central. Exit there on the left in the direction of travel.',
    chunks: [
      { phrase: 'wegen einer Weichenstörung', role: 'reason', meaning: 'due to a track-switch malfunction' },
      { phrase: 'Der Halt in Bonn-Beuel entfällt heute', role: 'event', meaning: 'The stop in Bonn-Beuel is omitted today' },
      { phrase: 'Ersatzhalt ist Bonn Hauptbahnhof', role: 'event', meaning: 'Replacement stop is Bonn Central' },
      { phrase: 'Ausstieg dort in Fahrtrichtung links', role: 'action', meaning: 'Exit there on the left in direction of travel' }
    ],
    question: 'You wanted to get off at Bonn-Beuel. What happens instead?',
    options: [
      'The train stops in Bonn-Beuel 12 minutes late.',
      'The stop in Bonn-Beuel is skipped; the train stops at Bonn Hbf instead.',
      'The train terminates immediately.',
      'Exit is on the right in Bonn-Beuel.'
    ],
    correctIndex: 1,
    explanation: '"Der Halt in Bonn-Beuel entfällt heute. Ersatzhalt ist Bonn Hauptbahnhof." -> skipped stop + replacement station.'
  },
  {
    id: 'a-re-tickets-bikes',
    mode: 'regional',
    title: 'Ticket Check & Bike Area',
    chime: 'none',
    board: {
      train: 'RB 48',
      destination: 'Wuppertal-Oberbarmen',
      via: 'Solingen',
      time: '08:20',
      platform: 'Onboard',
      delay: '0',
      status: 'Planmäßig'
    },
    text: 'Guten Morgen, meine Damen und Herren! Die neu zugestiegenen Fahrgäste, bitte halten Sie Ihre Fahrkarten zur Kontrolle bereit. Außerdem bitten wir alle Reisenden mit Fahrrädern, ausschließlich den Mehrzweckbereich am Zugende zu nutzen.',
    english: 'Good morning, ladies and gentlemen! Newly boarded passengers, please have your tickets ready for inspection. Also, we ask all travelers with bicycles to only use the multi-purpose area at the rear of the train.',
    chunks: [
      { phrase: 'Die neu zugestiegenen Fahrgäste,', role: 'opening', meaning: 'Newly boarded passengers,' },
      { phrase: 'bitte halten Sie Ihre Fahrkarten zur Kontrolle bereit', role: 'action', meaning: 'please keep your tickets ready for inspection' },
      { phrase: 'den Mehrzweckbereich am Zugende', role: 'action', meaning: 'the multi-purpose/bike area at the back of the train' }
    ],
    question: 'What are newly boarded passengers asked to do?',
    options: [
      'Move to the front of the train.',
      'Have their tickets ready for inspection (and bikes go to the rear multi-purpose zone).',
      'Get off at Solingen.',
      'Buy a reservation in the Bordbistro.'
    ],
    correctIndex: 1,
    explanation: '"Fahrkarten zur Kontrolle bereit halten" = keep tickets ready for checking; "Mehrzweckbereich" = bike/stroller area.'
  },

  // ========================
  // S-BAHN
  // ========================
  {
    id: 'a-sbahn-doors',
    mode: 'sbahn',
    title: 'S-Bahn Door Sensor Blocked',
    chime: 'sbahn-beep',
    board: {
      train: 'S3',
      destination: 'Spandau',
      via: 'Alexanderplatz – Friedrichstraße',
      time: '08:34',
      platform: '1',
      delay: '+2',
      status: 'Türbereich freihalten'
    },
    text: 'Nächster Halt: Alexanderplatz. Umsteigemöglichkeit zur U-Bahn und zum Regionalverkehr. Ausstieg in Fahrtrichtung links. — Bitte halten Sie den Türbereich frei und treten Sie aus der Lichtschranke! Zurückbleiben, bitte!',
    english: 'Next stop: Alexanderplatz. Transfer possibility to U-Bahn and regional rail. Exit on the left in the direction of travel. — Please keep the door area clear and step out of the light sensor! Stand back, please!',
    chunks: [
      { phrase: 'Umsteigemöglichkeit zur U-Bahn und zum Regionalverkehr', role: 'action', meaning: 'Transfers to subway and regional trains' },
      { phrase: 'Bitte halten Sie den Türbereich frei', role: 'action', meaning: 'Please keep the door zone clear' },
      { phrase: 'treten Sie aus der Lichtschranke!', role: 'action', meaning: 'step out of the door beam sensor!' },
      { phrase: 'Zurückbleiben, bitte!', role: 'action', meaning: 'Stand back, please (doors closing)!' }
    ],
    question: 'Why isn\'t the S-Bahn leaving the station yet?',
    options: [
      'There is a signal-box fault.',
      'Someone is standing in the doorway blocking the door sensor (Lichtschranke).',
      'The train ends at Alexanderplatz.',
      'The doors only open on the right.'
    ],
    correctIndex: 1,
    explanation: '"Türbereich frei halten" + "aus der Lichtschranke treten" = someone is blocking the door light-beam sensor.'
  },
  {
    id: 'a-sbahn-personen-gleis',
    mode: 'sbahn',
    title: 'S-Bahn Stopped: People on Tracks',
    chime: 'db-chime',
    board: {
      train: 'S1',
      destination: 'Wannsee',
      via: 'Potsdamer Platz',
      time: '21:10',
      platform: 'Onboard',
      delay: '+18',
      status: 'Verzögerung auf unbestimmte Zeit'
    },
    text: 'Liebe Fahrgäste, wir stehen derzeit noch vor dem Bahnhof Yorckstraße. Grund dafür sind unbefugte Personen im Gleisbereich. Sobald die Strecke von der Bundespolizei freigegeben wird, setzen wir unsere Fahrt fort. Wir bitten noch um etwas Geduld.',
    english: 'Dear passengers, we are currently stopped outside Yorckstraße station. The reason is unauthorized people in the track area. As soon as the line is cleared by federal police, we will continue our journey. We ask for a little more patience.',
    chunks: [
      { phrase: 'wir stehen derzeit noch vor dem Bahnhof', role: 'event', meaning: 'we are currently stopped before the station' },
      { phrase: 'Grund dafür sind unbefugte Personen im Gleisbereich', role: 'reason', meaning: 'reason: unauthorized people on the tracks' },
      { phrase: 'Sobald die Strecke ... freigegeben wird', role: 'action', meaning: 'As soon as the route is cleared' }
    ],
    question: 'Why has the S-Bahn stopped between stations?',
    options: [
      'A medical emergency inside the train.',
      'Unauthorized people are on the tracks; police must clear the area first.',
      'Snow damaged the overhead power line.',
      'The train is being split.'
    ],
    correctIndex: 1,
    explanation: '"unbefugte Personen im Gleisbereich" + "Bundespolizei freigegeben" = people on tracks, waiting for police clearance.'
  },
  {
    id: 'a-sbahn-previous-delay',
    mode: 'sbahn',
    title: 'S-Bahn Platform Change + Previous Delay',
    chime: 'db-chime',
    board: {
      train: 'S8',
      destination: 'Flughafen BER',
      via: 'Ostkreuz',
      time: '06:45',
      platform: '4',
      newPlatform: '2',
      delay: '+10',
      status: 'Heute Gleis 2 / +10'
    },
    text: 'Information zu S8 zum Flughafen BER, planmäßige Abfahrt 6 Uhr 45: heute circa 10 Minuten später und abweichend von Gleis 2. Grund dafür ist eine Verspätung aus vorheriger Fahrt.',
    english: 'Information regarding S8 to BER Airport, scheduled departure 06:45: today approx. 10 minutes later and departing from platform 2 instead. The reason is a delay from a previous journey.',
    chunks: [
      { phrase: 'heute circa 10 Minuten später', role: 'event', meaning: 'approx. 10 minutes late today' },
      { phrase: 'und abweichend von Gleis 2', role: 'event', meaning: 'and from platform 2 instead' },
      { phrase: 'eine Verspätung aus vorheriger Fahrt', role: 'reason', meaning: 'a delay from a previous trip' }
    ],
    question: 'What TWO things changed for your S8 to the airport?',
    options: [
      'It is cancelled and replaced by a bus.',
      'It is ~10 minutes late AND departs from Platform 2 instead of Platform 4.',
      'It departs 2 minutes early from Platform 10.',
      'It skips Ostkreuz.'
    ],
    correctIndex: 1,
    explanation: 'Watch for BOTH chunks in one sentence: "ca. 10 Minuten später" AND "abweichend von Gleis 2"!'
  },

  // ========================
  // PHASE 2: RARE & EDGE-CASE SCENARIOS
  // ========================
  {
    id: 'a-edge-ersatzzug',
    mode: 'station',
    title: 'Staff Shortage + Replacement Train',
    chime: 'db-chime',
    board: {
      train: 'ICE 2902',
      destination: 'München Hbf',
      via: 'Ersatzzug für ICE 572',
      time: '14:12',
      platform: '4',
      newPlatform: '8',
      delay: '+10',
      status: 'Ersatzzug auf Gleis 8'
    },
    text: 'Information zu ICE 572 nach München Hauptbahnhof, Abfahrt 14 Uhr 12: Dieser Zug fällt heute aufgrund eines kurzfristigen Personalausfalls leider aus. Ein Ersatzzug mit der Zugnummer ICE 2902 ist für Sie auf Gleis 8 bereitgestellt.',
    english: 'Information regarding ICE 572 to Munich Central, departure 14:12: This train is unfortunately cancelled today due to a short-notice staff absence. A replacement train with train number ICE 2902 is ready for you on platform 8.',
    chunks: [
      { phrase: 'aufgrund eines kurzfristigen Personalausfalls', role: 'reason', meaning: 'due to a short-notice staff absence' },
      { phrase: 'Ein Ersatzzug mit der Zugnummer ICE 2902 ist für Sie auf Gleis 8 bereitgestellt', role: 'action', meaning: 'A replacement train (ICE 2902) is waiting on platform 8' }
    ],
    question: 'ICE 572 is cancelled. How do you still travel to Munich?',
    options: [
      'Go outside for an SEV bus.',
      'Go to Platform 8 and board replacement train ICE 2902.',
      'Stay on Platform 4 for 50 minutes.',
      'Wait for the rear section of ICE 572.'
    ],
    correctIndex: 1,
    explanation: 'Even though ICE 572 is cancelled ("Personalausfall"), DB provided an "Ersatzzug" (ICE 2902) on Gleis 8.'
  },
  {
    id: 'a-edge-ueberholung',
    mode: 'regional',
    title: 'Waiting for Faster Train to Overtake',
    chime: 'db-chime',
    board: {
      train: 'RB 26',
      destination: 'Mainz Hbf',
      via: 'Koblenz – Bingen',
      time: '16:20',
      platform: 'Onboard',
      delay: '+7',
      status: 'Überholung durch ICE'
    },
    text: 'Liebe Fahrgäste, wir stehen hier kurz in Bingen. Wir warten auf die Überholung durch einen schnelleren Zug des Fernverkehrs. In circa fünf Minuten setzen wir unsere Fahrt fort. Bitte bleiben Sie im Zug.',
    english: 'Dear passengers, we are briefly stopped here in Bingen. We are waiting to be overtaken by a faster long-distance train. In about five minutes we will continue our journey. Please stay on the train.',
    chunks: [
      { phrase: 'wir warten auf die Überholung durch einen schnelleren Zug', role: 'event', meaning: 'we are waiting to be overtaken by a faster train' },
      { phrase: 'In circa fünf Minuten setzen wir unsere Fahrt fort', role: 'action', meaning: 'we will continue our journey in about 5 minutes' }
    ],
    question: 'Why did the Regionalbahn stop in Bingen, and should you get off?',
    options: [
      'The train terminates here; everyone must exit.',
      'It is letting a faster ICE overtake—stay onboard, it resumes in ~5 minutes.',
      'There is an emergency medical stop; switch to a bus.',
      'The doors are broken.'
    ],
    correctIndex: 1,
    explanation: '"Überholung durch einen schnelleren Zug" means a faster train is passing on the main track. Stay seated!'
  },
  {
    id: 'a-edge-anschluss-wartet',
    mode: 'ice',
    title: 'Connecting Train Waiting vs. Not Waiting',
    chime: 'db-chime',
    board: {
      train: 'ICE 690',
      destination: 'Berlin Hbf',
      via: 'Nächster Halt: Hannover Hbf',
      time: '20:40',
      platform: 'Onboard',
      delay: '+14',
      status: 'Anschlusszug wartet'
    },
    text: 'Meine Damen und Herren, wir erreichen in Kürze Hannover Hauptbahnhof mit einer Verspätung von 14 Minuten. Gute Nachricht für Anschlussreisende: Der ICE 845 nach Bremen auf Gleis 4 wartet voraussichtlich fünf Minuten auf Sie. Der RE 10 nach Bad Harzburg kann leider nicht warten.',
    english: 'Ladies and gentlemen, we will shortly arrive at Hanover Central with a delay of 14 minutes. Good news for connecting passengers: ICE 845 to Bremen on platform 4 is expected to wait 5 minutes for you. The RE 10 to Bad Harzburg unfortunately cannot wait.',
    chunks: [
      { phrase: 'wartet voraussichtlich fünf Minuten auf Sie', role: 'action', meaning: 'is expected to wait 5 minutes for you' },
      { phrase: 'kann leider nicht warten', role: 'event', meaning: 'unfortunately cannot wait' }
    ],
    question: 'Which connecting train is waiting for delayed passengers in Hanover?',
    options: [
      'RE 10 to Bad Harzburg.',
      'ICE 845 to Bremen on Platform 4 (waits ~5 min).',
      'Both connecting trains are waiting.',
      'Neither train is waiting.'
    ],
    correctIndex: 1,
    explanation: 'ICE 845 "wartet voraussichtlich fünf Minuten auf Sie", whereas RE 10 "kann leider nicht warten".'
  },
  {
    id: 'a-edge-tuer-klima',
    mode: 'ice',
    title: 'Broken Door & Failed Air Conditioning',
    chime: 'db-chime',
    board: {
      train: 'ICE 104',
      destination: 'Basel SBB',
      via: 'Freiburg(Breisgau)',
      time: '15:18',
      platform: 'Onboard',
      delay: '+4',
      status: 'Türstörung / Klima'
    },
    text: 'Liebe Fahrgäste, ein kurzer Hinweis zu unserem Zug: In Wagen 23 ist leider die Klimaanlage ausgefallen; im Wagen 24 sind noch freie Plätze verfügbar. Außerdem bleibt in Wagen 22 eine Tür wegen einer Türstörung außer Betrieb. Bitte nutzen Sie zum Aussteigen die benachbarten Türen.',
    english: 'Dear passengers, a quick note about our train: Unfortunately, the air conditioning in carriage 23 has failed; seats are still available in carriage 24. In addition, one door in carriage 22 remains out of service due to a door malfunction. Please use neighboring doors to exit.',
    chunks: [
      { phrase: 'ist leider die Klimaanlage ausgefallen', role: 'event', meaning: 'the air conditioning has failed' },
      { phrase: 'bleibt diese Tür ... außer Betrieb', role: 'event', meaning: 'this door remains out of service' },
      { phrase: 'nutzen Sie zum Aussteigen die benachbarten Türen', role: 'action', meaning: 'use the neighboring doors to get off' }
    ],
    question: 'What two practical issues were announced?',
    options: [
      'No AC in Coach 23 (free seats in 24) and one broken door in Coach 22.',
      'The Bordbistro is closed and all reservations are cancelled.',
      'The train skips Freiburg.',
      'First class is opened to everyone.'
    ],
    correctIndex: 0,
    explanation: '"Klimaanlage ausgefallen" in Wagen 23 + "Türstörung ... außer Betrieb" in Wagen 22.'
  },
  {
    id: 'a-edge-herrenlos',
    mode: 'station',
    title: 'Police Closure: Unattended Luggage',
    chime: 'warning',
    board: {
      train: 'S7 / RE',
      destination: 'Gleis 3 gesperrt',
      via: 'Polizeieinsatz',
      time: '13:05',
      platform: '3',
      delay: 'Gesperrt',
      status: 'Bahnsteig gesperrt!'
    },
    text: 'Achtung! Wegen eines herrenlosen Gepäckstücks ist der Bahnsteig an den Gleisen 3 und 4 derzeit durch die Bundespolizei gesperrt. Bitte verlassen Sie diesen Bereich umgehend und folgen Sie den Anweisungen des Personals.',
    english: 'Attention! Due to an unattended piece of luggage, the platform at tracks 3 and 4 is currently closed by federal police. Please leave this area immediately and follow staff instructions.',
    chunks: [
      { phrase: 'Wegen eines herrenlosen Gepäckstücks', role: 'reason', meaning: 'Due to an unattended piece of luggage' },
      { phrase: 'ist der Bahnsteig ... gesperrt', role: 'event', meaning: 'the platform is closed' },
      { phrase: 'Bitte verlassen Sie diesen Bereich umgehend', role: 'action', meaning: 'Please leave this area immediately' }
    ],
    question: 'Why are Platforms 3 and 4 being evacuated?',
    options: [
      'A fast ICE is passing through.',
      'Police closed the platform due to an unattended bag ("herrenloses Gepäckstück").',
      'Construction workers need the track.',
      'A regional train is reversed.'
    ],
    correctIndex: 1,
    explanation: '"herrenloses Gepäckstück" triggers a police security closure—leave the platform right away.'
  },
  {
    id: 'a-edge-tiere-brand',
    mode: 'regional',
    title: 'Animals on Track / Embankment Fire',
    chime: 'db-chime',
    board: {
      train: 'RE 7',
      destination: 'Dessau Hbf',
      via: 'Wannsee – Bad Belzig',
      time: '17:50',
      platform: 'Onboard',
      delay: '+30',
      status: 'Streckensperrung'
    },
    text: 'Sehr geehrte Fahrgäste, leider verzögert sich unsere Weiterfahrt auf unbestimmte Zeit. Grund dafür ist ein Böschungsbrand sowie Tiere im Gleisbereich vor uns. Sobald die Feuerwehr die Strecke wieder freigibt, informieren wir Sie.',
    english: 'Dear passengers, unfortunately our onward journey is delayed indefinitely. The reason is an embankment fire as well as animals on the tracks ahead of us. As soon as the fire department clears the line, we will inform you.',
    chunks: [
      { phrase: 'verzögert sich unsere Weiterfahrt auf unbestimmte Zeit', role: 'event', meaning: 'our onward trip is delayed indefinitely' },
      { phrase: 'ein Böschungsbrand sowie Tiere im Gleisbereich', role: 'reason', meaning: 'an embankment fire and animals on the tracks' }
    ],
    question: 'How long will the delay last, and what caused it?',
    options: [
      'Exactly 5 minutes, due to overtaking.',
      'Indefinite delay ("auf unbestimmte Zeit") due to an embankment fire and animals on tracks.',
      '10 minutes, due to ticket inspection.',
      'No delay; arriving on time.'
    ],
    correctIndex: 1,
    explanation: '"auf unbestimmte Zeit" = unknown duration; "Böschungsbrand" = grass fire next to tracks; "Tiere im Gleisbereich" = animals on tracks.'
  },
  {
    id: 'a-edge-erste-klasse',
    mode: 'regional',
    title: 'Overcrowded Train: 1st Class Opened',
    chime: 'db-chime',
    board: {
      train: 'RE 2',
      destination: 'Cottbus Hbf',
      via: 'Königs Wusterhausen',
      time: '18:02',
      platform: 'Onboard',
      delay: '+5',
      status: '1. Klasse freigegeben'
    },
    text: 'Liebe Fahrgäste, aufgrund des hohen Fahrgastaufkommens bitten wir Sie, alle Türen zum Einsteigen zu nutzen und in die Wagenmitte durchzugehen. Zudem ist die erste Klasse heute ausnahmsweise für alle Fahrgäste mit gültigem Ticket freigegeben.',
    english: 'Dear passengers, due to heavy passenger volume, we ask you to use all doors for boarding and move to the middle of the carriage. In addition, first class is exceptionally opened today to all passengers with a valid ticket.',
    chunks: [
      { phrase: 'aufgrund des hohen Fahrgastaufkommens', role: 'reason', meaning: 'due to the heavy passenger volume' },
      { phrase: 'die erste Klasse ist heute ... für alle Fahrgäste freigegeben', role: 'action', meaning: 'first class is opened to all passengers today' }
    ],
    question: 'Can you sit in 1st class today with your normal Deutschlandticket?',
    options: [
      'No, 1st class is closed.',
      'Yes! Because of overcrowding, 1st class is open to all valid ticket holders today.',
      'Only if you have a seat reservation.',
      'No, exit only.'
    ],
    correctIndex: 1,
    explanation: '"die erste Klasse ist ... für alle Fahrgäste freigegeben" = anyone with a valid 2nd-class ticket may sit there.'
  },
  {
    id: 'a-edge-nur-ausstieg',
    mode: 'station',
    title: 'Exit Only — No Boarding!',
    chime: 'db-chime',
    board: {
      train: 'S5',
      destination: 'Nur Ausstieg',
      via: 'Kein Zustieg',
      time: '22:15',
      platform: '2',
      delay: '0',
      status: 'Kein Zustieg!'
    },
    text: 'Achtung am Gleis 2! Der einfahrende Zug dient heute nur zum Ausstieg, kein Zustieg möglich! Bitte steigen Sie nicht ein. Die nächste S5 nach Spandau fährt in zehn Minuten.',
    english: 'Attention at platform 2! The arriving train is for exiting only today, no boarding possible! Please do not get on. The next S5 to Spandau departs in ten minutes.',
    chunks: [
      { phrase: 'dient heute nur zum Ausstieg, kein Zustieg möglich', role: 'action', meaning: 'is for exiting only today, no boarding possible' },
      { phrase: 'Bitte steigen Sie nicht ein', role: 'action', meaning: 'Please do not board' }
    ],
    question: 'The S5 pulls up to Platform 2. Should you get on?',
    options: [
      'Yes, hurry before the doors close.',
      'No! "Kein Zustieg möglich" — it is going out of service; wait 10 minutes for the next one.',
      'Only in the front carriage.',
      'Yes, it goes straight to the airport.'
    ],
    correctIndex: 1,
    explanation: '"nur zum Ausstieg, kein Zustieg möglich" means empty train going to the depot—do not board!'
  },
  {
    id: 'a-ice-standard-arrival',
    mode: 'ice',
    title: 'Standard Pre-Arrival (Every Stop Formula)',
    chime: 'db-chime',
    board: {
      train: 'ICE 594',
      destination: 'Berlin Hbf',
      via: 'In wenigen Minuten: Göttingen',
      time: '12:28',
      platform: 'Onboard',
      delay: '0',
      status: 'Ankunft in wenigen Minuten'
    },
    text: 'Meine Damen und Herren, in wenigen Minuten erreichen wir Göttingen. Ihre nächsten Anschlüsse: der Metronom nach Uelzen um 12 Uhr 39 von Gleis 6 sowie die Regionalbahn nach Bodenfelde um 12 Uhr 44 von Gleis 10. Ausstieg in Fahrtrichtung links. Wir verabschieden uns von allen Fahrgästen, die hier aussteigen, und bitten Sie, an Ihr Gepäck zu denken. Auf Wiedersehen.',
    english: 'Ladies and gentlemen, in a few minutes we will reach Göttingen. Your next connections: the Metronom to Uelzen at 12:39 from platform 6, as well as the regional train to Bodenfelde at 12:44 from platform 10. Exit on the left in the direction of travel. We say goodbye to all passengers getting off here and ask you to remember your luggage. Goodbye.',
    chunks: [
      { phrase: 'in wenigen Minuten erreichen wir Göttingen', role: 'opening', meaning: 'in a few minutes we reach Göttingen' },
      { phrase: 'Ihre nächsten Anschlüsse:', role: 'action', meaning: 'Your next connections:' },
      { phrase: 'Ausstieg in Fahrtrichtung links', role: 'action', meaning: 'Exit on the left in travel direction' },
      { phrase: 'Wir verabschieden uns von allen Fahrgästen, die hier aussteigen', role: 'action', meaning: 'Goodbye to everyone getting off here' },
      { phrase: 'bitten Sie, an Ihr Gepäck zu denken', role: 'action', meaning: 'ask you to remember your luggage' }
    ],
    question: 'If you are getting off in Göttingen and connecting to Uelzen, what do you need to know?',
    options: [
      'Exit on the right; train to Uelzen is on Platform 10.',
      'Exit on the left; Metronom to Uelzen leaves at 12:39 from Platform 6.',
      'The stop in Göttingen is skipped today.',
      'Exit on the left; Metronom is cancelled.'
    ],
    correctIndex: 1,
    explanation: '"in wenigen Minuten erreichen wir Göttingen" -> "Metronom nach Uelzen um 12:39 von Gleis 6" -> "Ausstieg in Fahrtrichtung links".'
  },
  {
    id: 'a-rb-bedarfshalt',
    mode: 'regional',
    title: 'Regional Stop & Request Stop (Bedarfshalt)',
    chime: 'db-chime',
    board: {
      train: 'RB 38',
      destination: 'Bedburg',
      via: 'Nächster Halt: Bedarfshalt',
      time: '14:06',
      platform: 'Onboard',
      delay: '0',
      status: 'Bedarfshalt'
    },
    text: 'Unser nächster Halt ist Erftstadt-Liblar. Dieser Halt ist ein Bedarfshalt. Fahrgäste mit Ausstiegswunsch drücken bitte rechtzeitig die Haltewunschtaste. Ausstieg in Fahrtrichtung rechts.',
    english: 'Our next stop is Erftstadt-Liblar. This stop is a request stop. Passengers wishing to exit please press the stop-request button in good time. Exit on the right in the direction of travel.',
    chunks: [
      { phrase: 'Unser nächster Halt ist Erftstadt-Liblar', role: 'opening', meaning: 'Our next stop is Erftstadt-Liblar' },
      { phrase: 'Dieser Halt ist ein Bedarfshalt', role: 'event', meaning: 'This stop is a request stop' },
      { phrase: 'drücken bitte rechtzeitig die Haltewunschtaste', role: 'action', meaning: 'press the stop button in good time' },
      { phrase: 'Ausstieg in Fahrtrichtung rechts', role: 'action', meaning: 'Exit on the right' }
    ],
    question: 'You want to get off at Erftstadt-Liblar. What must you do before the train arrives?',
    options: [
      'Nothing, the train always stops automatically.',
      'Press the stop-request button ("Haltewunschtaste") in time, and exit on the right.',
      'Move to the front coach only.',
      'Wait for the conductor to open the door manually.'
    ],
    correctIndex: 1,
    explanation: 'On rural Regionalbahnen, "Bedarfshalt" means the train skips the stop unless someone presses the stop button!'
  },

  // ========================
  // PHASE 3: PRIVATE REGIONAL OPERATORS (EUROBAHN RB 89, RRX, METRONOM / ODEG)
  // ========================
  {
    id: 'a-priv-rb89-paderborn-start',
    mode: 'private',
    title: 'eurobahn RB 89 Departure (Paderborn → Münster)',
    chime: 'db-chime',
    board: {
      train: 'RB 89',
      destination: 'Münster(Westf) Hbf',
      via: 'Lippstadt – Soest – Hamm(Westf)',
      time: '09:32',
      platform: 'Onboard',
      delay: '0',
      status: 'eurobahn · Ems-Börde-Bahn'
    },
    text: 'Herzlich willkommen in der eurobahn der Linie RB 89 auf der Fahrt nach Münster Hauptbahnhof über Lippstadt, Soest und Hamm. Unser nächster Halt ist Scharmede. Ausstieg in Fahrtrichtung rechts. Wir wünschen Ihnen eine angenehme Fahrt.',
    english: 'Welcome aboard the eurobahn line RB 89 traveling to Münster Central via Lippstadt, Soest, and Hamm. Our next stop is Scharmede. Exit on the right in the direction of travel. We wish you a pleasant journey.',
    chunks: [
      { phrase: 'Herzlich willkommen in der eurobahn der Linie RB 89', role: 'opening', meaning: 'Welcome aboard eurobahn line RB 89' },
      { phrase: 'über Lippstadt, Soest und Hamm', role: 'opening', meaning: 'via Lippstadt, Soest, and Hamm' },
      { phrase: 'Unser nächster Halt ist Scharmede', role: 'opening', meaning: 'Our next stop is Scharmede' },
      { phrase: 'Ausstieg in Fahrtrichtung rechts', role: 'action', meaning: 'Exit on the right' }
    ],
    question: 'Where is this RB 89 going, and which side do the doors open at Scharmede?',
    options: [
      'Going to Bielefeld; exit on the left.',
      'Going to Münster Hbf via Lippstadt, Soest & Hamm; exit on the right at Scharmede.',
      'Going to Kassel; exit on the right.',
      'Train terminates in Hamm; no exit at Scharmede.'
    ],
    correctIndex: 1,
    explanation: 'eurobahn welcomes passengers right after leaving Paderborn Hbf and announces the first stop (Scharmede) + exit side.'
  },
  {
    id: 'a-priv-rb89-hamm',
    mode: 'private',
    title: 'eurobahn RB 89 Arrival at Hamm (Connections)',
    chime: 'db-chime',
    board: {
      train: 'RB 89',
      destination: 'Münster(Westf) Hbf',
      via: 'In Kürze: Hamm(Westf) Hbf',
      time: '10:36',
      platform: 'Onboard',
      delay: '0',
      status: 'Anschlüsse in Hamm'
    },
    text: 'Sehr geehrte Fahrgäste, in Kürze erreichen wir Hamm Hauptbahnhof. Sie haben Anschluss an den RE 6 in Richtung Minden, den RE 1 in Richtung Dortmund und Köln sowie an die RB 69 nach Bielefeld. Bitte beachten Sie auch die Aushänge und weiteren Ansagen am Bahnsteig. Ausstieg in Fahrtrichtung links.',
    english: 'Dear passengers, shortly we will reach Hamm Central. You have a connection to RE 6 toward Minden, RE 1 toward Dortmund and Cologne, as well as RB 69 to Bielefeld. Please also check the posted notices and further announcements on the platform. Exit on the left in the direction of travel.',
    chunks: [
      { phrase: 'in Kürze erreichen wir Hamm Hauptbahnhof', role: 'opening', meaning: 'shortly we reach Hamm Central' },
      { phrase: 'Sie haben Anschluss an den RE 6 in Richtung Minden', role: 'action', meaning: 'You connect to RE 6 toward Minden' },
      { phrase: 'Bitte beachten Sie auch die Aushänge und weiteren Ansagen am Bahnsteig', role: 'action', meaning: 'Check posted notices & platform announcements' },
      { phrase: 'Ausstieg in Fahrtrichtung links', role: 'action', meaning: 'Exit on the left' }
    ],
    question: 'Why does eurobahn tell you to check the "Aushänge und weiteren Ansagen am Bahnsteig"?',
    options: [
      'Because Hamm is a request stop.',
      'Because platform numbers / last-minute DB track changes are shown on the platform boards & DB announcements.',
      'Because RB 89 ends in Hamm.',
      'Because you need a new ticket in Hamm.'
    ],
    correctIndex: 1,
    explanation: 'Private operators (like eurobahn) often list connecting train lines without track numbers—you check the DB platform boards ("Aushänge/Anzeigen") when you step out!'
  },
  {
    id: 'a-priv-rb89-muenster-end',
    mode: 'private',
    title: 'eurobahn RB 89 Final Stop (Münster Hbf)',
    chime: 'db-chime',
    board: {
      train: 'RB 89',
      destination: 'Münster(Westf) Hbf',
      via: 'Endstation',
      time: '11:11',
      platform: 'Onboard',
      delay: '0',
      status: 'Endstation'
    },
    text: 'Meine Damen und Herren, in wenigen Minuten erreichen wir unsere Endstation Münster Hauptbahnhof. Dieser Zug endet dort. Bitte alle aussteigen und achten Sie beim Verlassen des Zuges auf die Lücke zwischen Zug und Bahnsteigkante. Vielen Dank, dass Sie mit der eurobahn gefahren sind.',
    english: 'Ladies and gentlemen, in a few minutes we will reach our final stop Münster Central. This train terminates there. Everyone please exit, and when leaving the train mind the gap between train and platform edge. Thank you for traveling with eurobahn.',
    chunks: [
      { phrase: 'in wenigen Minuten erreichen wir unsere Endstation Münster Hauptbahnhof', role: 'opening', meaning: 'in a few minutes we reach our final stop Münster Central' },
      { phrase: 'Dieser Zug endet dort', role: 'event', meaning: 'This train terminates there' },
      { phrase: 'auf die Lücke zwischen Zug und Bahnsteigkante', role: 'action', meaning: 'watch the gap between train and platform edge' },
      { phrase: 'Vielen Dank, dass Sie mit der eurobahn gefahren sind', role: 'action', meaning: 'Thank you for traveling with eurobahn' }
    ],
    question: 'What two reminders are given before arriving at Münster Hbf?',
    options: [
      'Press the stop button and move to Coach 1.',
      'Everyone must get off (final stop) and mind the gap when exiting.',
      'Stay seated for Bielefeld.',
      'Transfer to an SEV bus at Scharmede.'
    ],
    correctIndex: 1,
    explanation: '"Dieser Zug endet dort. Bitte alle aussteigen" + "Lücke zwischen Zug und Bahnsteigkante" — standard terminus warning.'
  },
  {
    id: 'a-priv-rrx',
    mode: 'private',
    title: 'National Express (RRX) Welcome & Attendant',
    chime: 'db-chime',
    board: {
      train: 'RE 11 (RRX)',
      destination: 'Düsseldorf Hbf',
      via: 'Paderborn – Hamm – Dortmund – Essen',
      time: '13:08',
      platform: 'Onboard',
      delay: '0',
      status: 'National Express · RRX'
    },
    text: 'Herzlich willkommen im Rhein-Ruhr-Express der Linie RE 11 auf der Fahrt nach Düsseldorf Hauptbahnhof. Bei Fragen rund um Ihre Reise stehen Ihnen unsere Kundenbetreuer gerne zur Verfügung. Nächster Halt: Lippstadt.',
    english: 'Welcome aboard the Rhein-Ruhr-Express line RE 11 to Düsseldorf Central. If you have questions about your journey, our passenger attendants are happy to help. Next stop: Lippstadt.',
    chunks: [
      { phrase: 'Herzlich willkommen im Rhein-Ruhr-Express der Linie RE 11', role: 'opening', meaning: 'Welcome aboard RRX line RE 11' },
      { phrase: 'stehen Ihnen unsere Kundenbetreuer gerne zur Verfügung', role: 'action', meaning: 'our passenger attendants are glad to help you' },
      { phrase: 'Nächster Halt: Lippstadt', role: 'opening', meaning: 'Next stop: Lippstadt' }
    ],
    question: 'Who are "Kundenbetreuer" on National Express / RRX trains?',
    options: [
      'Security police on the platform.',
      'The onboard passenger attendants / train staff.',
      'Bus drivers for SEV.',
      'The ticket machines.'
    ],
    correctIndex: 1,
    explanation: 'Private operators (National Express, eurobahn, Metronom) call their onboard conductors "Kundenbetreuer"!'
  },
  {
    id: 'a-priv-odeg-metronom',
    mode: 'private',
    title: 'ODEG / Metronom Reduced Speed & Transfers',
    chime: 'db-chime',
    board: {
      train: 'RE 1 (ODEG)',
      destination: 'Berlin Hbf',
      via: 'Frankfurt(Oder)',
      time: '15:14',
      platform: 'Onboard',
      delay: '+15',
      status: 'Verminderte Geschwindigkeit'
    },
    text: 'Liebe Fahrgäste, herzlich willkommen bei der ODEG im RE 1 nach Berlin. Aufgrund einer technischen Störung am Zug fahren wir derzeit leider mit verminderter Geschwindigkeit. Ihre Übergangsmöglichkeiten am nächsten Halt entnehmen Sie bitte den Anzeigen im Zug.',
    english: 'Dear passengers, welcome aboard ODEG on RE 1 to Berlin. Due to a technical fault on the train, we are currently traveling at reduced speed. Please check the onboard displays for your transfer options at the next stop.',
    chunks: [
      { phrase: 'herzlich willkommen bei der ODEG', role: 'opening', meaning: 'welcome aboard ODEG' },
      { phrase: 'mit verminderter Geschwindigkeit', role: 'event', meaning: 'at reduced speed' },
      { phrase: 'Ihre Übergangsmöglichkeiten ... entnehmen Sie bitte den Anzeigen', role: 'action', meaning: 'check the displays for your transfer options' }
    ],
    question: 'Why is the train going slowly, and where do you check transfers?',
    options: [
      'Weather storm; ask the police.',
      'Technical fault on the train ("verminderte Geschwindigkeit"); check the onboard screens ("Anzeigen").',
      'Staff shortage; take a bus.',
      'Overtaking stop; wait 2 minutes.'
    ],
    correctIndex: 1,
    explanation: '"mit verminderter Geschwindigkeit" = reduced speed; "Übergangsmöglichkeiten ... entnehmen Sie bitte den Anzeigen" = check the screens inside the train.'
  }
];

// Builder LEGO Slots for interactive Chunk Builder
window.BahnData.BUILDER_SLOTS = {
  opening: [
    { id: 'b-op-1', text: 'Information zu ICE 572 nach München Hauptbahnhof, Abfahrt 14 Uhr 12:', en: 'Info regarding ICE 572 to Munich Central, dep. 14:12:' },
    { id: 'b-op-2', text: 'Achtung am Gleis 4! Information zu RE 1 nach Aachen:', en: 'Attention at platform 4! Info regarding RE 1 to Aachen:' },
    { id: 'b-op-3', text: 'Meine Damen und Herren, eine wichtige Information zu unserem ICE:', en: 'Ladies and gentlemen, important info about our ICE:' },
    { id: 'b-op-4', text: 'Gleis 6, Einfahrt ICE 704 nach Hamburg-Altona:', en: 'Platform 6, ICE 704 arriving to Hamburg-Altona:' }
  ],
  event: [
    { id: 'b-ev-1', text: 'heute circa 20 Minuten später.', en: 'today approx. 20 minutes later.' },
    { id: 'b-ev-2', text: 'fährt heute abweichend von Gleis 9.', en: 'departs today from platform 9 instead.' },
    { id: 'b-ev-3', text: 'fällt heute leider aus.', en: 'is unfortunately cancelled today.' },
    { id: 'b-ev-4', text: 'verkehrt heute in umgekehrter Wagenreihung.', en: 'is running today in reversed carriage order.' },
    { id: 'b-ev-5', text: 'wird heute umgeleitet und fährt ohne Halt in Fulda.', en: 'is rerouted today and runs without stopping in Fulda.' },
    { id: 'b-ev-6', text: 'Dieser Zug endet heute vorzeitig hier.', en: 'This train terminates early here today.' },
    { id: 'b-ev-7', text: 'wir warten auf die Überholung durch einen schnelleren Zug.', en: 'we are waiting to be overtaken by a faster train.' }
  ],
  reason: [
    { id: 'b-rs-0', text: '', en: '(No reason given)' },
    { id: 'b-rs-1', text: 'Grund dafür sind Verzögerungen im Betriebsablauf.', en: 'Reason: operational delays.' },
    { id: 'b-rs-2', text: 'Grund dafür ist eine technische Störung am Zug.', en: 'Reason: a technical malfunction on the train.' },
    { id: 'b-rs-3', text: 'Grund dafür ist eine Verspätung aus vorheriger Fahrt.', en: 'Reason: a delay from a previous journey.' },
    { id: 'b-rs-4', text: 'Aufgrund einer Stellwerkstörung kommt es zu Abweichungen.', en: 'Due to a signal-box fault, there are changes.' },
    { id: 'b-rs-5', text: 'Wegen eines Notarzteinsatzes am Gleis ist die Strecke gesperrt.', en: 'Due to an emergency medical response on the track, the line is closed.' },
    { id: 'b-rs-6', text: 'Grund dafür ist ein kurzfristiger Personalausfall.', en: 'Reason: a short-notice staff absence.' }
  ],
  action: [
    { id: 'b-ac-1', text: 'Wir bitten um Entschuldigung.', en: 'We apologize for the inconvenience.' },
    { id: 'b-ac-2', text: 'Bitte nutzen Sie alternativ die Züge des Nahverkehrs.', en: 'Please alternatively use regional trains.' },
    { id: 'b-ac-3', text: 'Ein Schienenersatzverkehr mit Bussen ist eingerichtet.', en: 'A replacement bus service is set up.' },
    { id: 'b-ac-4', text: 'Ihre Zugbindung ist aufgehoben.', en: 'Your train-specific ticket restriction is lifted.' },
    { id: 'b-ac-5', text: 'Vorsicht bei der Einfahrt! Bitte treten Sie zurück.', en: 'Stand clear as the train enters! Please step back.' },
    { id: 'b-ac-6', text: 'Bitte alle aussteigen! Ausstieg in Fahrtrichtung links.', en: 'Everyone please exit! Exit on the left in direction of travel.' },
    { id: 'b-ac-7', text: 'Ein Ersatzzug ICE 2902 ist auf Gleis 8 bereitgestellt.', en: 'Replacement train ICE 2902 is ready on platform 8.' }
  ]
};

// Listening & Dictation Drills
window.BahnData.CLOZE_DRILLS = [
  {
    id: 'cl-1',
    audio: 'Information zu RE 5 nach Koblenz: Dieser Zug fährt heute abweichend von Gleis 9.',
    before: 'Dieser Zug fährt heute',
    missing: 'abweichend',
    after: 'von Gleis 9.',
    choices: ['abweichend', 'voraussichtlich', 'umgekehrt', 'vorzeitig'],
    hint: 'Means "deviating / instead" — always signals a platform change!',
    english: 'This train departs today from platform 9 instead.'
  },
  {
    id: 'cl-2',
    audio: 'Achtung: ICE 884 nach Hamburg verkehrt heute in umgekehrter Wagenreihung.',
    before: 'ICE 884 verkehrt heute in',
    missing: 'umgekehrter Wagenreihung',
    after: '.',
    choices: ['umgekehrter Wagenreihung', 'vorheriger Fahrt', 'technischer Störung', 'höherer Geschwindigkeit'],
    hint: 'Coaches are flipped end-to-end!',
    english: 'ICE 884 is running today in reversed carriage order.'
  },
  {
    id: 'cl-3',
    audio: 'Nächster Halt: Frankfurt Hauptbahnhof. Ausstieg in Fahrtrichtung links.',
    before: 'Ausstieg in',
    missing: 'Fahrtrichtung links',
    after: '.',
    choices: ['Fahrtrichtung links', 'Fahrtrichtung rechts', 'Abteilung links', 'Bahnsteigkante rechts'],
    hint: 'Which direction + side?',
    english: 'Exit on the left in the direction of travel.'
  },
  {
    id: 'cl-4',
    audio: 'Zwischen Dortmund und Bochum ist ein Schienenersatzverkehr mit Bussen eingerichtet.',
    before: 'Zwischen Dortmund und Bochum ist ein',
    missing: 'Schienenersatzverkehr',
    after: 'mit Bussen eingerichtet.',
    choices: ['Schienenersatzverkehr', 'Fernverkehr', 'Betriebsablauf', 'Ersatzhalt'],
    hint: 'Abbreviated as SEV!',
    english: 'A rail replacement bus service has been set up between Dortmund and Bochum.'
  },
  {
    id: 'cl-5',
    audio: 'Grund dafür sind Verzögerungen im Betriebsablauf. Wir bitten um Entschuldigung.',
    before: 'Grund dafür sind Verzögerungen im',
    missing: 'Betriebsablauf',
    after: '.',
    choices: ['Betriebsablauf', 'Stellwerk', 'Türbereich', 'Fahrtverlauf'],
    hint: 'DB\'s famous catch-all word for operational congestion.',
    english: 'The reason for this is operational delays.'
  },
  {
    id: 'cl-6',
    audio: 'Aufgrund der hohen Verspätung ist Ihre Zugbindung aufgehoben.',
    before: 'Aufgrund der hohen Verspätung ist Ihre',
    missing: 'Zugbindung aufgehoben',
    after: '.',
    choices: ['Zugbindung aufgehoben', 'Reservierung bestätigt', 'Fahrkarte entwertet', 'Wagenreihung gedreht'],
    hint: 'Good news for Sparpreis ticket holders!',
    english: 'Due to the major delay, your train-specific ticket restriction is lifted.'
  },
  {
    id: 'cl-7',
    audio: 'Wegen einer Baustelle entfällt der Halt in Siegburg heute.',
    before: 'Wegen einer Baustelle',
    missing: 'entfällt',
    after: 'der Halt in Siegburg heute.',
    choices: ['entfällt', 'verspätet', 'wechselt', 'endet'],
    hint: 'Formal verb meaning "is dropped / skipped".',
    english: 'Due to construction work, the stop in Siegburg is skipped today.'
  },
  {
    id: 'cl-8',
    audio: 'Bitte halten Sie den Türbereich frei und treten Sie aus der Lichtschranke.',
    before: 'Bitte halten Sie den',
    missing: 'Türbereich frei',
    after: 'und treten Sie aus der Lichtschranke.',
    choices: ['Türbereich frei', 'Ruhebereich leise', 'Bahnsteig sauber', 'Sitzplatz reserviert'],
    hint: 'Why can\'t the doors close?',
    english: 'Please keep the door area clear and step out of the light sensor.'
  },
  {
    id: 'cl-9',
    audio: 'Dieser Zug wird heute in Hamm geteilt. Der vordere Zugteil fährt nach Bremen.',
    before: 'Dieser Zug wird heute in Hamm',
    missing: 'geteilt',
    after: '. Der vordere Zugteil fährt nach Bremen.',
    choices: ['geteilt', 'gesperrt', 'umgeleitet', 'eingesetzt'],
    hint: 'Splitting into two separate trains.',
    english: 'This train is split today in Hamm. The front section goes to Bremen.'
  },
  {
    id: 'cl-10',
    audio: 'Grund dafür ist eine Verspätung aus vorheriger Fahrt.',
    before: 'Grund dafür ist eine Verspätung aus',
    missing: 'vorheriger Fahrt',
    after: '.',
    choices: ['vorheriger Fahrt', 'technischer Störung', 'polizeilicher Maßnahme', 'witterungsbedingtem Ausfall'],
    hint: 'The train arrived late from its earlier trip.',
    english: 'The reason is a delay from a previous journey.'
  },
  {
    id: 'cl-11',
    audio: 'Dieser Zug fällt heute aufgrund eines kurzfristigen Personalausfalls leider aus.',
    before: 'Dieser Zug fällt heute aufgrund eines kurzfristigen',
    missing: 'Personalausfalls',
    after: 'leider aus.',
    choices: ['Personalausfalls', 'Böschungsbrandes', 'Fahrzeugtauschs', 'Ruhebereichs'],
    hint: 'The driver or crew is unavailable / sick.',
    english: 'This train is unfortunately cancelled today due to a short-notice staff absence.'
  },
  {
    id: 'cl-12',
    audio: 'Wir warten auf die Überholung durch einen schnelleren Zug.',
    before: 'Wir warten auf die',
    missing: 'Überholung',
    after: 'durch einen schnelleren Zug.',
    choices: ['Überholung', 'Zugteilung', 'Umleitung', 'Kontrolle'],
    hint: 'Letting a faster ICE pass on the main track.',
    english: 'We are waiting to be overtaken by a faster train.'
  },
  {
    id: 'cl-13',
    audio: 'Für den ausgefallenen ICE ist ein Ersatzzug auf Gleis 8 bereitgestellt.',
    before: 'Für den ausgefallenen ICE ist ein',
    missing: 'Ersatzzug',
    after: 'auf Gleis 8 bereitgestellt.',
    choices: ['Ersatzzug', 'Zugteil', 'Anschluss', 'Türbereich'],
    hint: 'A substitute train (not a bus) is ready.',
    english: 'A replacement train is provided on platform 8 for the cancelled ICE.'
  },
  {
    id: 'cl-14',
    audio: 'Aufgrund einer Türstörung bleibt diese Tür heute außer Betrieb.',
    before: 'Aufgrund einer Türstörung bleibt diese Tür heute',
    missing: 'außer Betrieb',
    after: '.',
    choices: ['außer Betrieb', 'freigegeben', 'aufgehoben', 'abweichend'],
    hint: 'Means "out of service / out of order".',
    english: 'Due to a door malfunction, this door remains out of service today.'
  },
  {
    id: 'cl-15',
    audio: 'Wegen eines herrenlosen Gepäckstücks ist Gleis 3 derzeit gesperrt.',
    before: 'Wegen eines',
    missing: 'herrenlosen Gepäckstücks',
    after: 'ist Gleis 3 derzeit gesperrt.',
    choices: ['herrenlosen Gepäckstücks', 'hohen Fahrgastaufkommens', 'defekten Stellwerks', 'kurzen Halts'],
    hint: 'Someone left an unattended bag on the platform.',
    english: 'Due to an unattended piece of luggage, platform 3 is currently closed.'
  },
  {
    id: 'cl-16',
    audio: 'Achtung am Gleis 2: Dieser Zug dient heute nur zum Ausstieg, kein Zustieg möglich.',
    before: 'Dieser Zug dient heute nur zum Ausstieg,',
    missing: 'kein Zustieg möglich',
    after: '.',
    choices: ['kein Zustieg möglich', 'alle bitte einsteigen', 'erste Klasse freigegeben', 'Zugbindung aufgehoben'],
    hint: 'Do NOT board this train!',
    english: 'This train is for exiting only today, no boarding possible.'
  },
  {
    id: 'cl-17',
    audio: 'Bitte beachten Sie auch die Aushänge und weiteren Ansagen am Bahnsteig.',
    before: 'Bitte beachten Sie auch die',
    missing: 'Aushänge',
    after: 'und weiteren Ansagen am Bahnsteig.',
    choices: ['Aushänge', 'Fahrkarten', 'Reservierungen', 'Lichtschranken'],
    hint: 'Printed schedules/notices posted on the platform.',
    english: 'Please also pay attention to the posted notices and further announcements on the platform.'
  },
  {
    id: 'cl-18',
    audio: 'In Kürze erreichen wir Hamm Hauptbahnhof. Sie haben Anschluss an den RE 6 in Richtung Minden.',
    before: 'Sie haben Anschluss an den RE 6',
    missing: 'in Richtung',
    after: 'Minden.',
    choices: ['in Richtung', 'außer Betrieb', 'aufgrund von', 'ohne Halt'],
    hint: 'Common eurobahn phrase meaning "heading toward".',
    english: 'You have a connection to RE 6 heading toward Minden.'
  }
];
