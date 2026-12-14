/**
 * Datos geográficos, calendario real (3–8 Feb 2027), eclipse solar anular
 * y polilíneas de la expedición por la Carretera Austral (Ruta 7).
 */

window.EXPEDITION_DATA = {
  title: "Carretera Austral · Feb 2027",
  subtitle: "Mié 3 a Lun 8 de Febrero 2027 · Puerto Montt → Hornopirén → Bimodal → Futaleufú (Eclipse) → Puyuhuapi → Queulat",
  summary: {
    totalRoadKm: 540,
    totalFerryKm: 72,
    totalKm: 612,
    ferryCount: 3,
    tripDates: "3 – 8 Feb 2027",
    regions: ["Región de Los Lagos", "Región de Aysén"],
    totalHoursDriveAndFerry: 17.0
  },

  eclipse: {
    dateLabel: "Sábado 6 de Febrero, 2027",
    location: "Futaleufú, Región de Los Lagos (Línea Central)",
    type: "Eclipse Solar Anular — «Anillo de Fuego»",
    durationAnnularity: "7 min 29 seg",
    obscuration: "96% del disco solar (Magnitud 0,93)",
    timezone: "Hora local Chile (CLST, UTC-3)",
    phases: [
      { id: "c1", time: "10:22", label: "Inicio Parcial (C1)", desc: "La Luna comienza a morder el borde del Sol.", pct: 0 },
      { id: "c2", time: "11:51", label: "Inicio Anularidad (C2)", desc: "Se forma el espectacular Anillo de Fuego completo.", pct: 46 },
      { id: "max", time: "11:55", label: "Máximo del Eclipse", desc: "Alineación central perfecta sobre Futaleufú (~96% cobertura).", pct: 50 },
      { id: "c3", time: "11:59", label: "Fin Anularidad (C3)", desc: "Terminan los 7m 29s de anillo dorado; sigue la fase parcial.", pct: 54 },
      { id: "c4", time: "13:34", label: "Fin Parcial (C4)", desc: "La Luna abandona por completo el disco solar.", pct: 100 }
    ],
    bestSpots: [
      "Lago Espolón (espejo de agua y horizonte abierto al norte/noreste)",
      "Mirador Piedra del Águila (vista panorámica del valle del río Futaleufú)",
      "Laguna Espejo o costanera del pueblo de Futaleufú",
      "Sector Río Azul / acceso Reserva Nacional Futaleufú"
    ],
    safetyNote:
      "Al ser un eclipse ANULAR, la Luna no cubre el 100% del Sol en ningún momento. Es obligatorio usar lentes certificados ISO 12312-2 o filtros solares homologados durante TODAS las fases, incluido el Anillo de Fuego."
  },

  /**
   * Días reales del viaje (actúan como filtros principales)
   */
  days: [
    {
      id: "all",
      kicker: "3–8 Feb",
      title: "Todo el Viaje",
      color: "#2dd4bf"
    },
    {
      id: "dia-1",
      kicker: "Mié 3 Feb",
      title: "Hornopirén",
      color: "#f59e0b"
    },
    {
      id: "dia-2",
      kicker: "Jue 4 Feb",
      title: "Bimodal 10 AM",
      color: "#2dd4bf"
    },
    {
      id: "dia-3-4",
      kicker: "Vie 5 – Sáb 6",
      title: "☀️ Eclipse",
      color: "#fb923c"
    },
    {
      id: "dia-5",
      kicker: "Dom 7 Feb",
      title: "→ Puyuhuapi",
      color: "#a78bfa"
    },
    {
      id: "dia-6",
      kicker: "Lun 8 Feb",
      title: "Ventisquero",
      color: "#38bdf8"
    }
  ],

  /**
   * Segmentos secuenciales del recorrido (total = 612 km)
   */
  segments: [
    {
      id: "seg-1",
      dayId: "dia-1",
      dateLabel: "Mié 3 Feb",
      stageId: "etapa-1",
      from: "Puerto Montt (Km 0)",
      to: "Caleta La Arena",
      routeLabel: "Ruta 7 · Pavimento",
      mode: "road",
      surface: "Pavimento",
      distanceKm: 45,
      durationHrs: 0.9,
      coords: [
        [-41.4718, -72.9369],
        [-41.4840, -72.9000],
        [-41.5030, -72.8520],
        [-41.5220, -72.8150],
        [-41.5520, -72.7680],
        [-41.5760, -72.7350],
        [-41.6150, -72.6850],
        [-41.6520, -72.6600],
        [-41.6945, -72.6425]
      ],
      elevations: [14, 18, 35, 22, 40, 28, 15, 24, 6]
    },
    {
      id: "seg-2",
      dayId: "dia-1",
      dateLabel: "Mié 3 Feb",
      stageId: "etapa-1",
      from: "Caleta La Arena",
      to: "Caleta Puelche",
      routeLabel: "Barcaza · Estuario de Reloncaví",
      mode: "ferry",
      surface: "Navegación (30–40 min)",
      distanceKm: 7,
      durationHrs: 0.65,
      coords: [
        [-41.6945, -72.6425],
        [-41.7180, -72.6480],
        [-41.7418, -72.6515]
      ],
      elevations: [0, 0, 0]
    },
    {
      id: "seg-3",
      dayId: "dia-1",
      dateLabel: "Mié 3 Feb",
      stageId: "etapa-1",
      from: "Caleta Puelche",
      to: "Hornopirén",
      routeLabel: "Ruta 7 · Pavimento / Escénica",
      mode: "road",
      surface: "Pavimento",
      distanceKm: 60,
      durationHrs: 1.25,
      coords: [
        [-41.7418, -72.6515],
        [-41.7680, -72.6680],
        [-41.7940, -72.6710],
        [-41.8450, -72.6450],
        [-41.8820, -72.6150],
        [-41.9120, -72.5820],
        [-41.9460, -72.5240],
        [-41.9693, -72.4631]
      ],
      elevations: [8, 45, 32, 95, 118, 65, 38, 12]
    },
    {
      id: "seg-4",
      dayId: "dia-2",
      dateLabel: "Jue 4 Feb · 10:00 AM",
      stageId: "etapa-2",
      from: "Hornopirén (Zarpe 10:00)",
      to: "Leptepu (~13:30)",
      routeLabel: "Ruta Bimodal · Barcaza Fiordo Comau",
      mode: "ferry",
      surface: "Navegación (3h 30m)",
      distanceKm: 48,
      durationHrs: 3.6,
      coords: [
        [-41.9693, -72.4631],
        [-42.0250, -72.4760],
        [-42.0920, -72.4810],
        [-42.1620, -72.4840],
        [-42.2320, -72.4760],
        [-42.2980, -72.4630],
        [-42.3505, -72.4560],
        [-42.4000, -72.4440],
        [-42.4438, -72.4280],
        [-42.4650, -72.4300],
        [-42.4810, -72.4390]
      ],
      elevations: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    },
    {
      id: "seg-5",
      dayId: "dia-2",
      dateLabel: "Jue 4 Feb · ~13:45",
      stageId: "etapa-2",
      from: "Leptepu",
      to: "Fiordo Largo",
      routeLabel: "Ruta Bimodal · Península Comau (10 km tierra)",
      mode: "road",
      surface: "Ripio / Enlace terrestre",
      distanceKm: 10,
      durationHrs: 0.3,
      coords: [
        [-42.4810, -72.4390],
        [-42.4944, -72.4413],
        [-42.5026, -72.4440],
        [-42.5108, -72.4516],
        [-42.5190, -72.4710],
        [-42.5271, -72.4845],
        [-42.5394, -72.5015],
        [-42.5450, -72.5160],
        [-42.5475, -72.5260]
      ],
      elevations: [5, 38, 72, 95, 88, 62, 34, 15, 6]
    },
    {
      id: "seg-6",
      dayId: "dia-2",
      dateLabel: "Jue 4 Feb · ~14:15",
      stageId: "etapa-2",
      from: "Fiordo Largo",
      to: "Caleta Gonzalo (~15:00)",
      routeLabel: "Ruta Bimodal · Barcaza Fiordo Reñihué",
      mode: "ferry",
      surface: "Navegación (45 min)",
      distanceKm: 17,
      durationHrs: 0.75,
      coords: [
        [-42.5475, -72.5260],
        [-42.5610, -72.5420],
        [-42.5620, -72.5580],
        [-42.5550, -72.5730],
        [-42.5515, -72.5890],
        [-42.5595, -72.6020]
      ],
      elevations: [0, 0, 0, 0, 0, 0]
    },
    {
      id: "seg-7",
      dayId: "dia-2",
      dateLabel: "Jue 4 Feb · Tarde",
      stageId: "etapa-2",
      from: "Caleta Gonzalo",
      to: "Chaitén",
      routeLabel: "Ruta 7 · Parque Nacional Pumalín",
      mode: "road",
      surface: "Pavimento / Tramos ripio",
      distanceKm: 58,
      durationHrs: 1.25,
      coords: [
        [-42.5595, -72.6020],
        [-42.6050, -72.5880],
        [-42.6520, -72.5750],
        [-42.7150, -72.5660],
        [-42.7750, -72.5820],
        [-42.8150, -72.6150],
        [-42.8680, -72.6850],
        [-42.9183, -72.7086]
      ],
      elevations: [8, 72, 140, 215, 165, 110, 28, 10]
    },
    {
      id: "seg-8",
      dayId: "dia-2",
      dateLabel: "Jue 4 Feb · Tarde",
      stageId: "etapa-2",
      from: "Chaitén",
      to: "Villa Santa Lucía",
      routeLabel: "Ruta 7 · Lago Yelcho",
      mode: "road",
      surface: "Pavimento",
      distanceKm: 76,
      durationHrs: 1.35,
      coords: [
        [-42.9183, -72.7086],
        [-42.9520, -72.6120],
        [-42.9820, -72.5220],
        [-43.0750, -72.4650],
        [-43.1680, -72.4330],
        [-43.2550, -72.4250],
        [-43.3400, -72.3920],
        [-43.4133, -72.3653]
      ],
      elevations: [10, 48, 82, 115, 58, 95, 180, 235]
    },
    {
      id: "seg-9",
      dayId: "dia-2",
      dateLabel: "Jue 4 Feb · Atardecer",
      stageId: "etapa-2",
      from: "Villa Santa Lucía",
      to: "Futaleufú",
      routeLabel: "Rutas 235-CH / 231-CH · Valle Futaleufú",
      mode: "road",
      surface: "Pavimento y ripio escénico",
      distanceKm: 77,
      durationHrs: 1.55,
      coords: [
        [-43.4133, -72.3653],
        [-43.4350, -72.2450],
        [-43.4650, -72.0950],
        [-43.3950, -72.0380],
        [-43.3250, -71.9880],
        [-43.2580, -71.9420],
        [-43.2120, -71.9020],
        [-43.1850, -71.8669]
      ],
      elevations: [235, 290, 245, 285, 318, 342, 358, 355]
    },
    {
      id: "seg-10",
      dayId: "dia-5",
      dateLabel: "Dom 7 Feb",
      stageId: "etapa-3",
      from: "Futaleufú",
      to: "Villa Santa Lucía (Empalme Ruta 7)",
      routeLabel: "Rutas 231-CH / 235-CH · Regreso a Ruta 7",
      mode: "road",
      surface: "Pavimento y ripio escénico",
      distanceKm: 77,
      durationHrs: 1.5,
      coords: [
        [-43.1850, -71.8669],
        [-43.2120, -71.9020],
        [-43.2580, -71.9420],
        [-43.3250, -71.9880],
        [-43.3950, -72.0380],
        [-43.4650, -72.0950],
        [-43.4350, -72.2450],
        [-43.4133, -72.3653]
      ],
      elevations: [355, 358, 342, 318, 285, 245, 290, 235]
    },
    {
      id: "seg-11",
      dayId: "dia-5",
      dateLabel: "Dom 7 Feb",
      stageId: "etapa-3",
      from: "Villa Santa Lucía",
      to: "La Junta",
      routeLabel: "Ruta 7 · Ingreso Región de Aysén",
      mode: "road",
      surface: "Pavimento",
      distanceKm: 70,
      durationHrs: 1.25,
      coords: [
        [-43.4133, -72.3653],
        [-43.5150, -72.3620],
        [-43.6250, -72.3710],
        [-43.7350, -72.3820],
        [-43.8450, -72.3920],
        [-43.9725, -72.4044]
      ],
      elevations: [235, 320, 415, 285, 145, 52]
    },
    {
      id: "seg-12",
      dayId: "dia-5",
      dateLabel: "Dom 7 Feb",
      stageId: "etapa-3",
      from: "La Junta",
      to: "Puyuhuapi",
      routeLabel: "Ruta 7 · Lago Risopatrón y Fiordo Puyuhuapi",
      mode: "road",
      surface: "Pavimento",
      distanceKm: 45,
      durationHrs: 0.9,
      coords: [
        [-43.9725, -72.4044],
        [-44.0550, -72.4420],
        [-44.1380, -72.4880],
        [-44.2050, -72.5180],
        [-44.2680, -72.5360],
        [-44.3256, -72.5578]
      ],
      elevations: [52, 96, 138, 112, 65, 10]
    },
    {
      id: "seg-13",
      dayId: "dia-6",
      dateLabel: "Lun 8 Feb",
      stageId: "etapa-4",
      from: "Puyuhuapi",
      to: "P.N. Queulat · Ventisquero Colgante",
      routeLabel: "Ruta 7 + Sendero Mirador Ventisquero (6 km trek)",
      mode: "trek",
      surface: "22 km auto + 6 km trekking",
      distanceKm: 22,
      durationHrs: 0.75,
      coords: [
        [-44.3256, -72.5578],
        [-44.3640, -72.5680],
        [-44.4020, -72.5690],
        [-44.4320, -72.5640],
        [-44.4445, -72.5595]
      ],
      elevations: [10, 42, 95, 165, 425]
    }
  ],

  /**
   * Hitos principales con fechas exactas del viaje (Mié 3 a Lun 8 de Febrero 2027)
   */
  milestones: [
    {
      id: "puerto-montt",
      order: 1,
      dayId: "dia-1",
      dateBadge: "Mié 3 Feb",
      name: "Puerto Montt",
      tag: "Mié 3 Feb · Km 0 Inicio Ruta 7",
      stageId: "etapa-1",
      region: "Región de Los Lagos",
      coords: [-41.4718, -72.9369],
      elevation: 14,
      mode: "road",
      segmentIndex: 0,
      progressOffset: 0,
      image: "assets/stage1-hornopiren.jpg",
      summary: "Arranque oficial de la expedición el miércoles 3 de febrero desde el Km 0 de la Carretera Austral. Ideal para salir con estanque lleno, provisiones y los pasajes de la Ruta Bimodal del jueves ya confirmados.",
      highlights: ["Km 0 Carretera Austral", "Borde costero Seno de Reloncaví", "Parque Nacional Alerce Andino"],
      tip: "Aprovecha de llevar tus lentes certificados ISO 12312-2 para el eclipse del sábado en Futaleufú desde Puerto Montt."
    },
    {
      id: "caleta-la-arena",
      order: 2,
      dayId: "dia-1",
      dateBadge: "Mié 3 Feb",
      name: "Caleta La Arena → Puelche",
      tag: "Mié 3 Feb · Barcaza Estuario Reloncaví",
      stageId: "etapa-1",
      region: "Región de Los Lagos",
      coords: [-41.6945, -72.6425],
      elevation: 6,
      mode: "ferry",
      segmentIndex: 1,
      progressOffset: 0,
      image: "assets/stage1-hornopiren.jpg",
      summary: "A 45 km de Puerto Montt se embarca en la primera barcaza cruzando el Estuario de Reloncaví (~35 min) hasta Caleta Puelche, puerta de entrada a Hualaihué.",
      highlights: ["Cruce marítimo de 35 min", "Salidas continuas por orden de llegada", "Vistas al Volcán Yates"],
      tip: "En febrero puede haber fila en horas punta; calcula 20–30 minutos de margen para embarcar."
    },
    {
      id: "hornopiren",
      order: 3,
      dayId: "dia-1",
      dateBadge: "Mié 3 Feb",
      name: "Hornopirén (Noche 1)",
      tag: "Mié 3 Feb · Base para Zarpe 10:00 AM",
      stageId: "etapa-1",
      region: "Región de Los Lagos",
      coords: [-41.9693, -72.4631],
      elevation: 12,
      mode: "road",
      segmentIndex: 3,
      progressOffset: 0,
      image: "assets/stage1-hornopiren.jpg",
      summary: "Llegada el miércoles tras 60 km escénicos desde Caleta Puelche. Noche estratégica en Hornopirén para descansar y abordar sin apuros la barcaza bimodal del jueves a las 10:00 AM.",
      highlights: ["Volcán Hornopirén", "Termas de Pichicolo", "Rampa de zarpe Somarco"],
      tip: "Carga bencina la tarde del miércoles en la Copec de Hornopirén y recuerda el check-in obligatorio el jueves a las 08:00 hrs (2 horas antes del zarpe)."
    },
    {
      id: "fiordo-comau-leptepu",
      order: 4,
      dayId: "dia-2",
      dateBadge: "Jue 4 Feb · 10:00",
      name: "Zarpe 10:00 AM → Leptepu",
      tag: "Jue 4 Feb · Barcaza Fiordo Comau (3h 30m)",
      stageId: "etapa-2",
      region: "Región de Los Lagos",
      coords: [-42.4810, -72.4390],
      elevation: 0,
      mode: "ferry",
      segmentIndex: 4,
      progressOffset: 0,
      image: "assets/stage2-bimodal.jpg",
      summary: "El jueves 4 de febrero zarpan puntualmente a las 10:00 AM desde Hornopirén navegando el Fiordo Comau durante ~3,5 horas entre paredones de granito, cascadas y selva fría, arribando a Leptepu cerca de las 13:30 hrs.",
      highlights: ["Zarpe 10:00 AM exacto", "Navegación Fiordo Comau y Canal Cholgo", "Desembarque en Leptepu (~13:30)"],
      tip: "Lleva snacks, abrigo para la cubierta y batería cargada: es una de las navegaciones más escénicas de Chile."
    },
    {
      id: "fiordo-largo",
      order: 5,
      dayId: "dia-2",
      dateBadge: "Jue 4 Feb · ~13:45",
      name: "Leptepu → Fiordo Largo",
      tag: "Jue 4 Feb · Enlace Terrestre 10 km",
      stageId: "etapa-2",
      region: "Región de Los Lagos",
      coords: [-42.5475, -72.5260],
      elevation: 6,
      mode: "road",
      segmentIndex: 5,
      progressOffset: 0,
      image: "assets/stage2-bimodal.jpg",
      summary: "Tras bajar en Leptepu se cruzan 10 km (~15 min) por la Península de Comau entre alerces y helechos gigantes hasta el embarcadero de Fiordo Largo para tomar la segunda barcaza.",
      highlights: ["10 km en caravana coordinada", "Península de Comau", "Conexión inmediata a barcaza 2"],
      tip: "No te detengas en el enlace de 10 km: la segunda barcaza espera al convoy completo para zarpar."
    },
    {
      id: "caleta-gonzalo",
      order: 6,
      dayId: "dia-2",
      dateBadge: "Jue 4 Feb · ~15:00",
      name: "Caleta Gonzalo (Pumalín)",
      tag: "Jue 4 Feb · Fin Barcaza Reñihué (45 min)",
      stageId: "etapa-2",
      region: "Región de Los Lagos",
      coords: [-42.5595, -72.6020],
      elevation: 8,
      mode: "ferry",
      segmentIndex: 6,
      progressOffset: 0,
      image: "assets/stage2-bimodal.jpg",
      summary: "Desembarque aproximado a las 15:00 hrs en Caleta Gonzalo, corazón del Parque Nacional Pumalín Douglas Tompkins. Desde aquí restan ~211 km terrestres (~4h 15m) hasta Futaleufú.",
      highlights: ["Fiordo Reñihué", "Parque Nacional Pumalín", "Sendero Los Alerces (breve parada)"],
      tip: "En febrero hay luz natural hasta pasadas las 21:15 hrs, ideal para disfrutar Pumalín y llegar con luz a Futaleufú."
    },
    {
      id: "chaiten",
      order: 7,
      dayId: "dia-2",
      dateBadge: "Jue 4 Feb · ~16:30",
      name: "Chaitén y Lago Yelcho",
      tag: "Jue 4 Feb · Paso por Palena (~134 km a Villa Santa Lucía)",
      stageId: "etapa-2",
      region: "Región de Los Lagos",
      coords: [-42.9183, -72.7086],
      elevation: 10,
      mode: "road",
      segmentIndex: 7,
      progressOffset: 0,
      image: "assets/stage2-bimodal.jpg",
      summary: "A 58 km al sur de Caleta Gonzalo aparece Chaitén frente al volcán homónimo. Luego la ruta bordea el espectacular Lago Yelcho y su puente colgante hasta el desvío en Villa Santa Lucía.",
      highlights: ["Volcán Chaitén", "Recarga de combustible", "Puente Puerto Cárdenas y Lago Yelcho"],
      tip: "Parada express obligada en Chaitén para llenar estanque antes de encarar el tramo cordillerano hacia Futaleufú."
    },
    {
      id: "futaleufu-llegada",
      order: 8,
      dayId: "dia-2",
      dateBadge: "Jue 4 – Vie 5 Feb",
      name: "Futaleufú (Llegada y Exploración)",
      tag: "Jue 4 Noche & Vie 5 Feb · Valle Turquesa",
      stageId: "etapa-2",
      region: "Región de Los Lagos",
      coords: [-43.1850, -71.8669],
      elevation: 355,
      mode: "road",
      segmentIndex: 9,
      progressOffset: 0,
      image: "assets/stage3-futaleufu.jpg",
      summary: "Llegada al atardecer del jueves (~19:30–20:30 hrs) siguiendo el cajón turquesa del Río Futaleufú. El viernes 5 es perfecto para descansar, hacer rafting/kayak y elegir el mejor mirador para el eclipse del sábado.",
      highlights: ["Río Futaleufú (Rafting / Kayak)", "Lago Espolón y Laguna Espejo", "Reconocimiento lugar del eclipse"],
      tip: "El viernes 5 recorre Lago Espolón o Piedra del Águila para definir tu spot fotográfico del sábado por la mañana."
    },
    {
      id: "eclipse-futaleufu",
      order: 9,
      dayId: "dia-3-4",
      dateBadge: "Sáb 6 Feb · 11:51",
      name: "☀️ Eclipse Anular «Anillo de Fuego»",
      tag: "Sáb 6 Feb 2027 · 10:22 a 13:34 hrs (Máx 11:55)",
      stageId: "eclipse",
      region: "Futaleufú · Línea Central",
      coords: [-43.1620, -71.8350],
      elevation: 390,
      mode: "eclipse",
      segmentIndex: 9,
      progressOffset: 0.02,
      image: "assets/stage-eclipse.jpg",
      summary: "¡El gran hito del viaje! El sábado 6 de febrero de 2027, Futaleufú se ubica justo sobre la línea central del Eclipse Solar Anular: el Anillo de Fuego durará 7 minutos y 29 segundos (11:51 a 11:59 hrs, máximo a las 11:55 hrs con ~96% del Sol cubierto).",
      highlights: ["Anularidad: 11:51 – 11:59 hrs", "Duración récord: 7 min 29 seg", "Parcial: 10:22 a 13:34 hrs (CLST)"],
      tip: "OBLIGATORIO usar lentes ISO 12312-2 en todo momento (en un eclipse anular nunca se mira a ojo desnudo). Haz clic en «☀️ Eclipse 6 Feb» arriba para ver el simulador."
    },
    {
      id: "villa-santa-lucia-sur",
      order: 10,
      dayId: "dia-5",
      dateBadge: "Dom 7 Feb",
      name: "Empalme Ruta 7 → La Junta",
      tag: "Dom 7 Feb · Ingreso a la Región de Aysén",
      stageId: "etapa-3",
      region: "Región de Aysén",
      coords: [-43.9725, -72.4044],
      elevation: 52,
      mode: "road",
      segmentIndex: 11,
      progressOffset: 0,
      image: "assets/stage4-puyuhuapi.jpg",
      summary: "El domingo 7 salen de Futaleufú regresando 77 km hasta Villa Santa Lucía para retomar la Ruta 7 hacia el sur, cruzar la Cuesta Moraga e ingresar oficialmente a la Región de Aysén en La Junta.",
      highlights: ["Retorno Valle Futaleufú", "Límite Regional Los Lagos / Aysén", "La Junta (bencina y almuerzo)"],
      tip: "Carga combustible en La Junta y aprovecha de almorzar antes de los últimos 45 km hacia el Fiordo Puyuhuapi."
    },
    {
      id: "puyuhuapi",
      order: 11,
      dayId: "dia-5",
      dateBadge: "Dom 7 Feb",
      name: "Puyuhuapi",
      tag: "Dom 7 Feb · Fiordo, Termas y Lago Risopatrón",
      stageId: "etapa-3",
      region: "Región de Aysén",
      coords: [-44.3256, -72.5578],
      elevation: 10,
      mode: "road",
      segmentIndex: 12,
      progressOffset: 0,
      image: "assets/stage4-puyuhuapi.jpg",
      summary: "Tras bordear el espejado Lago Risopatrón llegan el domingo a Puyuhuapi (~192 km totales desde Futaleufú, ~4 hrs). Pueblo de raíces alemanas y chilotas ideal para reponer energías en termas frente al fiordo.",
      highlights: ["Lago Risopatrón", "Termas de Ventisquero y Puyuhuapi", "Costanera del Fiordo Puyuhuapi"],
      tip: "Si el P.N. Queulat estuviera cerrado el lunes (revisar nota del día 8), saliendo temprano de Futaleufú el domingo podrías ingresar antes de las 14:30 hrs."
    },
    {
      id: "ventisquero-colgante",
      order: 12,
      dayId: "dia-6",
      dateBadge: "Lun 8 Feb",
      name: "Ventisquero Colgante (P.N. Queulat)",
      tag: "Lun 8 Feb · Trekking 6 km (2,5 – 3,5 hrs)",
      stageId: "etapa-4",
      region: "Región de Aysén",
      coords: [-44.4445, -72.5595],
      elevation: 425,
      mode: "trek",
      segmentIndex: 12,
      progressOffset: 1,
      image: "assets/stage4-puyuhuapi.jpg",
      summary: "A 22 km al sur de Puyuhuapi espera el trekking estrella del Parque Nacional Queulat: 6 km ida y vuelta (+340 m desnivel, dificultad media) cruzando la pasarela colgante y selva siempreverde hasta el Mirador del Ventisquero Colgante y Laguna Témpanos.",
      highlights: ["6 km ida/vuelta · Dificultad Media", "Pasarela Colgante Río Ventisquero", "Mirador Glaciar y Laguna Témpanos"],
      tip: "⚠️ ALERTA CONAF: Queulat opera habitualmente de MARTES a DOMINGO (09:00–16:30, último ingreso 14:30) y exige ticket previo en pasesparques.cl. Confirma con tiempo si abrirá el lunes 8 de febrero en verano."
    }
  ],

  dailyPlan: [
    {
      dayId: "dia-1",
      date: "Miércoles 3 de Febrero, 2027",
      shortDate: "Mié 3 Feb",
      title: "Puerto Montt → Hornopirén",
      subtitle: "Inicio Km 0 Ruta 7 · 105 km terrestres + Barcaza Estuario de Reloncaví",
      color: "#f59e0b",
      overnight: "Hornopirén",
      image: "assets/stage1-hornopiren.jpg",
      milestoneId: "hornopiren",
      items: [
        { time: "08:30", title: "Salida desde Puerto Montt (Km 0)", desc: "Estanque lleno, provisiones, mapas offline y lentes ISO 12312-2 para el eclipse.", type: "road", milestoneId: "puerto-montt" },
        { time: "09:30", title: "Embarque Caleta La Arena → Caleta Puelche", desc: "45 km costeros. Barcaza por el Estuario de Reloncaví (~35 min, salidas frecuentes por orden de llegada).", type: "ferry", milestoneId: "caleta-la-arena" },
        { time: "10:30", title: "Desembarque en Puelche y Ruta Escénica", desc: "60 km bordeando Contao, fiordos y vistas panorámicas al Volcán Yates.", type: "road", milestoneId: "hornopiren" },
        { time: "12:00", title: "Llegada a Hornopirén y Almuerzo", desc: "Check-in en alojamiento y almuerzo de mariscos o gastronomía local.", type: "stay", milestoneId: "hornopiren" },
        { time: "15:00", title: "Tarde Libre: Termas o Miradores", desc: "Relajo en Termas de Pichicolo o caminata corta hacia el sector Río Blanco / P.N. Hornopirén.", type: "activity", milestoneId: "hornopiren" },
        { time: "19:30", title: "Preparación Zarpe Bimodal (Jueves 10 AM)", desc: "Cargar combustible a tope en Hornopirén y dejar pasajes Somarco listos.", type: "tip", milestoneId: "hornopiren" }
      ]
    },
    {
      dayId: "dia-2",
      date: "Jueves 4 de Febrero, 2027",
      shortDate: "Jue 4 Feb",
      title: "Ruta Bimodal (10:00 AM) → Futaleufú",
      subtitle: "2 Barcazas por fiordos (65 km) + 221 km por Pumalín, Chaitén y Lago Yelcho",
      color: "#2dd4bf",
      overnight: "Futaleufú",
      image: "assets/stage2-bimodal.jpg",
      milestoneId: "fiordo-comau-leptepu",
      items: [
        { time: "08:00", title: "Check-in obligatorio en Rampa Hornopirén", desc: "Presentarse puntualmente a las 08:00 hrs (2 horas antes del zarpe de las 10:00 AM) con boleto bimodal, cédula y patente del vehículo.", type: "alert", milestoneId: "hornopiren" },
        { time: "10:00", title: "Zarpe Barcaza 1: Hornopirén → Leptepu", desc: "Navegación épica de 3h 30m por el Canal Cholgo y Fiordo Comau entre cascadas y selva fría.", type: "ferry", milestoneId: "fiordo-comau-leptepu" },
        { time: "13:30", title: "Enlace Terrestre: Leptepu → Fiordo Largo", desc: "Conducción inmediata de 10 km (~15 min) en caravana por la Península de Comau.", type: "road", milestoneId: "fiordo-largo" },
        { time: "14:15", title: "Zarpe Barcaza 2: Fiordo Largo → Caleta Gonzalo", desc: "45 minutos navegando el Fiordo Reñihué hacia el corazón del P.N. Pumalín.", type: "ferry", milestoneId: "caleta-gonzalo" },
        { time: "15:00", title: "Caleta Gonzalo y Parque Nacional Pumalín", desc: "Desembarque y tramo escénico de 58 km entre alerces milenarios y Volcán Chaitén.", type: "road", milestoneId: "caleta-gonzalo" },
        { time: "16:30", title: "Parada Express en Chaitén", desc: "Recarga rápida de bencina y café antes de bordear el Lago Yelcho y llegar a Villa Santa Lucía.", type: "road", milestoneId: "chaiten" },
        { time: "20:00", title: "Llegada a Futaleufú (con luz de día)", desc: "Ingreso por el cañón turquesa del río Futaleufú (en febrero oscurece ~21:15 hrs). Check-in y cena.", type: "stay", milestoneId: "futaleufu-llegada" }
      ]
    },
    {
      dayId: "dia-3-4",
      date: "Viernes 5 de Febrero, 2027",
      shortDate: "Vie 5 Feb",
      title: "Exploración en Futaleufú · Previa del Eclipse",
      subtitle: "Día sin grandes traslados · Aventura en río turquesa y scouting de miradores",
      color: "#38bdf8",
      overnight: "Futaleufú",
      image: "assets/stage3-futaleufu.jpg",
      milestoneId: "futaleufu-llegada",
      items: [
        { time: "09:30", title: "Mañana Relajada en Futaleufú", desc: "Desayuno con calma tras el largo cruce bimodal y paseo por la plaza y Laguna Espejo.", type: "stay", milestoneId: "futaleufu-llegada" },
        { time: "11:00", title: "Rafting, Kayak o Trekking Piedra del Águila", desc: "Disfrutar las aguas turquesa del Río Futaleufú o las vistas panorámicas del valle.", type: "activity", milestoneId: "futaleufu-llegada" },
        { time: "16:00", title: "Reconocimiento Spot del Eclipse", desc: "Visitar Lago Espolón o Mirador Piedra del Águila verificando horizonte despejado al norte/noreste.", type: "eclipse", milestoneId: "eclipse-futaleufu" },
        { time: "19:30", title: "Checklist Astronómico y Meteorología", desc: "Revisar pronóstico de nubosidad, cargar baterías/trípodes y dejar a mano lentes ISO 12312-2.", type: "tip", milestoneId: "eclipse-futaleufu" }
      ]
    },
    {
      dayId: "dia-3-4",
      date: "Sábado 6 de Febrero, 2027",
      shortDate: "Sáb 6 Feb",
      title: "☀️ Eclipse Solar Anular «Anillo de Fuego»",
      subtitle: "Futaleufú en la línea central exacta · 7 min 29 seg de anularidad (96% cobertura)",
      color: "#fb923c",
      overnight: "Futaleufú",
      image: "assets/stage-eclipse.jpg",
      isEclipseDay: true,
      milestoneId: "eclipse-futaleufu",
      items: [
        { time: "09:00", title: "Instalación Temprana en Punto de Observación", desc: "Llegar con anticipación a Lago Espolón o mirador elegido para evitar congestión local.", type: "activity", milestoneId: "eclipse-futaleufu" },
        { time: "10:22", title: "Inicio Eclipse Parcial (Primer Contacto)", desc: "La Luna comienza a cubrir el Sol. Usar lentes certificados ISO 12312-2 obligatoriamente.", type: "eclipse", milestoneId: "eclipse-futaleufu", openEclipse: true },
        { time: "11:51", title: "🔥 Inicio Anularidad — Anillo de Fuego", desc: "Se completa el aro dorado en el cielo patagónico. Cae la temperatura y la luz ambiental.", type: "eclipse", milestoneId: "eclipse-futaleufu", openEclipse: true },
        { time: "11:55", title: "Máximo del Eclipse (~96% Cobertura)", desc: "Alineación central perfecta sobre Futaleufú (magnitud 0,93). Nunca mirar sin filtro solar.", type: "eclipse", milestoneId: "eclipse-futaleufu", openEclipse: true },
        { time: "11:59", title: "Fin de la Anularidad (7m 29s totales)", desc: "Termina el anillo completo y comienza la fase parcial decreciente.", type: "eclipse", milestoneId: "eclipse-futaleufu", openEclipse: true },
        { time: "13:34", title: "Fin del Eclipse Parcial y Celebración", desc: "Almuerzo en Futaleufú, tarde libre y carga de combustible para salir rumbo al sur mañana.", type: "stay", milestoneId: "futaleufu-llegada" }
      ]
    },
    {
      dayId: "dia-5",
      date: "Domingo 7 de Febrero, 2027",
      shortDate: "Dom 7 Feb",
      title: "Salida Futaleufú → La Junta → Puyuhuapi",
      subtitle: "~192 km terrestres (~4 hrs) · Ingreso a la Región de Aysén y Fiordo Puyuhuapi",
      color: "#a78bfa",
      overnight: "Puyuhuapi",
      image: "assets/stage4-puyuhuapi.jpg",
      milestoneId: "puyuhuapi",
      items: [
        { time: "09:00", title: "Salida desde Futaleufú hacia Ruta 7", desc: "77 km por Puerto Ramírez hasta Villa Santa Lucía. (Salir a las 08:00 si decides hacer Queulat hoy en la tarde).", type: "road", milestoneId: "futaleufu-llegada" },
        { time: "10:30", title: "Empalme Ruta 7 y Cuesta Moraga", desc: "Retorno a la Carretera Austral en dirección sur cruzando el límite Los Lagos / Aysén.", type: "road", milestoneId: "villa-santa-lucia-sur" },
        { time: "12:00", title: "Parada en La Junta (Región de Aysén)", desc: "Recarga de bencina y almuerzo patagón en el «Pueblo del Encuentro».", type: "road", milestoneId: "villa-santa-lucia-sur" },
        { time: "13:45", title: "Lago Risopatrón → Fiordo Puyuhuapi", desc: "Últimos 45 km pavimentados rodeados de bosque húmedo siempreverde.", type: "road", milestoneId: "puyuhuapi" },
        { time: "14:45", title: "Llegada a Puyuhuapi y Termas", desc: "Check-in, paseo por la costanera alemana-chilota y tarde termal frente al fiordo.", type: "stay", milestoneId: "puyuhuapi" }
      ]
    },
    {
      dayId: "dia-6",
      date: "Lunes 8 de Febrero, 2027",
      shortDate: "Lun 8 Feb",
      title: "Trekking Ventisquero Colgante (P.N. Queulat)",
      subtitle: "22 km al sur de Puyuhuapi + 6 km trekking ida/vuelta (2,5 a 3,5 hrs · Media)",
      color: "#38bdf8",
      overnight: "Puyuhuapi",
      image: "assets/stage4-puyuhuapi.jpg",
      milestoneId: "ventisquero-colgante",
      items: [
        { time: "08:30", title: "Traslado Puyuhuapi → Portería P.N. Queulat", desc: "22 km al sur por Ruta 7 (~25 min). Llevar chaqueta impermeable, agua, snacks y calzado con agarre.", type: "road", milestoneId: "ventisquero-colgante" },
        { time: "09:00", title: "⚠️ Control CONAF (Ticket pasesparques.cl)", desc: "Verificar anticipadamente apertura día lunes en febrero (normalmente abre mar–dom, último ingreso 14:30).", type: "alert", milestoneId: "ventisquero-colgante" },
        { time: "09:20", title: "Inicio Trekking Sendero Mirador Ventisquero", desc: "Cruce de pasarela colgante sobre el río lechoso y ascenso (+340 m) entre coigües y nalcas gigantes.", type: "trek", milestoneId: "ventisquero-colgante" },
        { time: "11:00", title: "Mirador Principal del Ventisquero Colgante", desc: "Vista frontal del glaciar suspendido y sus cascadas cayendo a la Laguna Témpanos.", type: "trek", milestoneId: "ventisquero-colgante" },
        { time: "12:30", title: "Descenso y Desvío a Laguna Témpanos", desc: "Caminata plana adicional de 15–20 min hasta la orilla de la laguna glaciar (bote opcional en verano).", type: "activity", milestoneId: "ventisquero-colgante" },
        { time: "14:30", title: "Regreso a Puyuhuapi · Cierre de Expedición", desc: "Almuerzo tardío, kuchen patagónico y descanso frente al fiordo.", type: "stay", milestoneId: "puyuhuapi" }
      ]
    }
  ],

  dailySchedule: [
    {
      date: "Mié 3 Feb",
      title: "Puerto Montt → Hornopirén",
      detail: "105 km terrestres + barcaza Estuario de Reloncaví (Caleta La Arena – Puelche, ~35 min). Noche en Hornopirén.",
      badge: "road"
    },
    {
      date: "Jue 4 Feb",
      title: "10:00 AM Barcaza Hornopirén (Bimodal) → Futaleufú",
      detail: "Check-in obligatorio 08:00 AM en rampa. Zarpe 10:00 AM por Fiordo Comau → Leptepu (~13:30) → 10 km a Fiordo Largo → Barcaza Reñihué a Caleta Gonzalo (~15:00) → Pumalín, Chaitén, Lago Yelcho y llegada a Futaleufú (~19:30–20:30).",
      badge: "ferry"
    },
    {
      date: "Vie 5 Feb",
      title: "Día de Exploración en Futaleufú",
      detail: "Descanso tras el cruce bimodal, rafting/kayak en aguas turquesa y reconocimiento del punto de observación (Lago Espolón o Piedra del Águila).",
      badge: "road"
    },
    {
      date: "Sáb 6 Feb",
      title: "☀️ Eclipse Solar Anular «Anillo de Fuego» en Futaleufú",
      detail: "Inicio parcial 10:22 · Anillo de Fuego de 11:51 a 11:59 hrs (7m 29s, máximo 11:55 hrs, 96% cobertura) · Fin parcial 13:34 hrs. Lentes ISO 12312-2 obligatorios.",
      badge: "eclipse"
    },
    {
      date: "Dom 7 Feb",
      title: "Salida Futaleufú → Puyuhuapi",
      detail: "~192 km (~4 hrs). Regreso a Ruta 7 en Villa Santa Lucía, cruce a Región de Aysén por La Junta, Lago Risopatrón y llegada al Fiordo Puyuhuapi.",
      badge: "road"
    },
    {
      date: "Lun 8 Feb",
      title: "Trekking Ventisquero Colgante (P.N. Queulat)",
      detail: "22 km al sur de Puyuhuapi + 6 km de trekking (2,5–3,5 hrs, dificultad media). ⚠️ Verificar en pasesparques.cl si CONAF habilita apertura lunes en verano (normalmente abre mar–dom, último ingreso 14:30).",
      badge: "trek"
    }
  ],

  ferryGuide: [
    {
      name: "1. Estuario de Reloncaví (Mié 3 Feb)",
      route: "Caleta La Arena ↔ Caleta Puelche",
      duration: "30 – 40 min",
      booking: "Por orden de llegada (salidas frecuentes todo el día)",
      note: "Cruce corto. En pleno febrero puede haber cola; calcula 20–30 min extra."
    },
    {
      name: "2. Bimodal — Fiordo Comau (Jue 4 Feb · 10:00 AM)",
      route: "Hornopirén → Leptepu",
      duration: "3h 30m (10:00 → ~13:30)",
      booking: "Boleto bimodal obligatorio · Check-in 08:00 AM",
      note: "Tramo marítimo estelar de la jornada. Abrigo para cubierta superior."
    },
    {
      name: "3. Bimodal — Fiordo Reñihué (Jue 4 Feb · ~14:15)",
      route: "Fiordo Largo → Caleta Gonzalo",
      duration: "45 min (~14:15 → ~15:00)",
      booking: "Incluida en el mismo ticket bimodal",
      note: "Conecta tras conducir 10 km desde Leptepu y te deja en Parque Nacional Pumalín."
    }
  ],

  /**
   * Puntos de Interés (POIs) reales a lo largo de la ruta:
   * Estaciones COPEC, Supermercados, Spots Fotográficos y Termas.
   */
  poiCategories: [
    { id: "copec", label: "Copec", icon: "⛽", color: "#ef4444" },
    { id: "market", label: "Súper", icon: "🛒", color: "#10b981" },
    { id: "photo", label: "Fotos", icon: "📸", color: "#f59e0b" },
    { id: "termas", label: "Termas", icon: "♨️", color: "#ec4899" }
  ],

  pois: [
    // --- ESTACIONES COPEC REALES (con km exactos de manejo solo en tierra) ---
    {
      id: "copec-pm",
      category: "copec",
      name: "Copec Puerto Montt (Salida Ruta 7)",
      roadKm: 0,
      legKm: 0,
      coords: [-41.4775, -72.9210],
      address: "Av. Juan Soler Manfredini / Acceso Pelluco",
      detail: "Estación completa con Pronto, bencina 93/95/97 y diésel. Punto ideal para partir con estanque lleno al 100%."
    },
    {
      id: "copec-hornopiren",
      category: "copec",
      name: "Copec Hornopirén",
      roadKm: 105,
      legKm: 105,
      coords: [-41.9645, -72.4665],
      address: "Carretera Austral Km 107, Río Negro Hornopirén",
      detail: "Única estación formal de Hualaihué (+105 km manejo desde Pto. Montt). Recarga obligatoria el miércoles antes de la Ruta Bimodal."
    },
    {
      id: "copec-chaiten",
      category: "copec",
      name: "Copec Chaitén",
      roadKm: 173,
      legKm: 68,
      coords: [-42.9170, -72.7055],
      address: "Av. Corcovado Nº 453, Chaitén",
      detail: "+68 km de tierra desde Hornopirén (10 km Leptepu + 58 km Pumalín). Llena aquí antes de encarar Lago Yelcho y Futaleufú."
    },
    {
      id: "copec-futaleufu",
      category: "copec",
      name: "Punto Copec Futaleufú",
      roadKm: 326,
      legKm: 153,
      coords: [-43.1885, -71.8555],
      address: "Ruta CH-231, Sector Aeródromo Futaleufú",
      detail: "+153 km desde Chaitén (tramo más largo entre estaciones). Ofrece gasolina 95, diésel y tienda. Llevar efectivo de respaldo."
    },
    {
      id: "copec-lajunta",
      category: "copec",
      name: "Copec La Junta (Pronto Express)",
      roadKm: 473,
      legKm: 147,
      coords: [-43.9735, -72.4055],
      address: "Ruta 7 Km 269 · Av. Argentina 1050, La Junta",
      detail: "+147 km desde Futaleufú. Estación muy completa en Aysén con Pronto Express, baños y cajero automático."
    },
    {
      id: "copec-puyuhuapi",
      category: "copec",
      name: "Copec Puyuhuapi",
      roadKm: 518,
      legKm: 45,
      coords: [-44.3245, -72.5565],
      address: "Calle Ernesto Ludwig, Puyuhuapi",
      detail: "+45 km desde La Junta. Recarga clave antes de los 22 km (ida) al P.N. Queulat y continuación hacia el sur."
    },

    // --- SUPERMERCADOS Y ABASTECIMIENTO ---
    {
      id: "market-pm",
      category: "market",
      name: "Supermercados Puerto Montt (Lider / Jumbo)",
      roadKm: 0,
      coords: [-41.4660, -72.9460],
      address: "Centro / Costanera Puerto Montt",
      detail: "Mejor lugar para la compra grande de agua, snacks de ruta, frutas y provisiones a precios normales."
    },
    {
      id: "market-hornopiren",
      category: "market",
      name: "Supermercados Centro Hornopirén",
      roadKm: 105,
      coords: [-41.9675, -72.4650],
      address: "Calle Bernardo O'Higgins / Plaza Hornopirén",
      detail: "Buen surtido de abarrotes, panadería y snacks para llevar a bordo de las 4 horas de barcaza del jueves."
    },
    {
      id: "market-chaiten",
      category: "market",
      name: "Supermercados y Panadería Chaitén",
      roadKm: 173,
      coords: [-42.9205, -72.7105],
      address: "Centro de Chaitén (Av. Pedro Aguirre Cerda)",
      detail: "Parada rápida tras salir de Pumalín para reponer agua, sándwiches y provisiones."
    },
    {
      id: "market-futaleufu",
      category: "market",
      name: "Supermercados y Almacenes Futaleufú",
      roadKm: 326,
      coords: [-43.1840, -71.8685],
      address: "Calle Bernardo O'Higgins / Plaza Futaleufú",
      detail: "Abastecimiento local para los 3 días en Futaleufú (ideal comprar el viernes para el picnic del eclipse del sábado)."
    },
    {
      id: "market-lajunta",
      category: "market",
      name: "Supermercados y Cafés La Junta",
      roadKm: 473,
      coords: [-43.9710, -72.4030],
      address: "Eje Ruta 7 / Av. Patricio Lynch, La Junta",
      detail: "Almacenes, verdulería, cajero y buenos locales para almorzar el domingo camino a Puyuhuapi."
    },
    {
      id: "market-puyuhuapi",
      category: "market",
      name: "Almacenes y Repostería Puyuhuapi",
      roadKm: 518,
      coords: [-44.3270, -72.5590],
      address: "Costanera Otto Uebel, Puyuhuapi",
      detail: "Minimarkets locales y famosos kuchenes alemanes para llevar al trekking del lunes (no hay ventas en P.N. Queulat)."
    },

    // --- SPOTS FOTOGRÁFICOS Y MIRADORES ---
    {
      id: "photo-yates",
      category: "photo",
      name: "Mirador Costero Pichicolo y Volcán Yates",
      roadKm: 88,
      coords: [-41.9100, -72.5840],
      address: "Ruta 7 entre Contao y Hornopirén",
      detail: "Panorámica limpia del Seno de Reloncaví con el cono nevado del Volcán Yates reflejado en el fiordo."
    },
    {
      id: "photo-comau",
      category: "photo",
      name: "Cubierta Barcaza · Cascadas Fiordo Comau",
      roadKm: 105,
      coords: [-42.2400, -72.4760],
      address: "Navegación Hornopirén → Leptepu",
      detail: "Paredones verticales de granito cubiertos de bosque siempreverde y cascadas cayendo directo al mar."
    },
    {
      id: "photo-alerces",
      category: "photo",
      name: "Sendero Los Alerces (P.N. Pumalín)",
      roadKm: 128,
      coords: [-42.6380, -72.5780],
      address: "Ruta 7, 13 km al sur de Caleta Gonzalo",
      detail: "Caminata corta (40 min) entre alerces milenarios de más de 3.000 años en un bosque de cuento."
    },
    {
      id: "photo-chaiten",
      category: "photo",
      name: "Mirador Volcán Chaitén y Bosque Calcinado",
      roadKm: 152,
      coords: [-42.8180, -72.6250],
      address: "Ruta 7, acceso Sendero Volcán Chaitén",
      detail: "Vista dramática del cráter humeante y la regeneración natural tras la erupción de 2008."
    },
    {
      id: "photo-yelcho",
      category: "photo",
      name: "Puente Colgante Puerto Cárdenas y Lago Yelcho",
      roadKm: 219,
      coords: [-43.1680, -72.4330],
      address: "Ruta 7 · Desagüe Lago Yelcho",
      detail: "Icónico puente colgante sobre aguas verde esmeralda con glaciares colgantes al fondo."
    },
    {
      id: "photo-espolon",
      category: "photo",
      name: "Lago Espolón y Mirador Piedra del Águila (☀️ Eclipse)",
      roadKm: 326,
      coords: [-43.1600, -71.8320],
      address: "10 km al norte de Futaleufú",
      detail: "Spot fotográfico estrella para el Eclipse Solar Anular del 6 de febrero: horizonte despejado, montañas y reflejo en el lago."
    },
    {
      id: "photo-risopatron",
      category: "photo",
      name: "Mirador Lago Risopatrón",
      roadKm: 502,
      coords: [-44.2050, -72.5180],
      address: "Ruta 7, 16 km al norte de Puyuhuapi",
      detail: "Espejo de agua rodeado de selva fría patagónica y cumbres nevadas justo antes de llegar al fiordo."
    },
    {
      id: "photo-queulat",
      category: "photo",
      name: "Mirador Ventisquero Colgante y Laguna Témpanos",
      roadKm: 540,
      coords: [-44.4445, -72.5595],
      address: "Parque Nacional Queulat (6 km trekking)",
      detail: "Postal mítica de la Carretera Austral: glaciar colgado entre dos cerros con cascadas cayendo a la laguna."
    },

    // --- TERMAS Y PARADAS DE DESCANSO ---
    {
      id: "termas-pichicolo",
      category: "termas",
      name: "Termas de Pichicolo",
      roadKm: 92,
      coords: [-41.9180, -72.5650],
      address: "15 km al oeste de Hornopirén",
      detail: "Pozones termales naturales inmersos en bosque nativo, ideales para la tarde del miércoles 3."
    },
    {
      id: "termas-amarillo",
      category: "termas",
      name: "Termas de El Amarillo",
      roadKm: 196,
      coords: [-42.9820, -72.5020],
      address: "25 km al sur de Chaitén (desvío corto)",
      detail: "Aguas termales rústicas al pie del volcán Michinmahuida en el sector sur de Pumalín."
    },
    {
      id: "termas-puyuhuapi",
      category: "termas",
      name: "Termas de Ventisquero y Puyuhuapi Lodge",
      roadKm: 523,
      coords: [-44.3620, -72.5690],
      address: "Orilla Fiordo Puyuhuapi (5–8 km al sur del pueblo)",
      detail: "Piscinas termales al aire libre frente al fiordo: premio perfecto la tarde del domingo 7 o post-trekking."
    }
  ]
};
