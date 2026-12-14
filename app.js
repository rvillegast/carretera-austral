/**
 * Motor interactivo del viaje por la Carretera Austral (3–8 Febrero 2027)
 * Incluye calendario real día por día, simulador del Eclipse Solar Anular (6 Feb)
 * y trekking al Ventisquero Colgante en P.N. Queulat (8 Feb).
 */
(function () {
  "use strict";

  const DATA = window.EXPEDITION_DATA;
  if (!DATA) {
    console.error("EXPEDITION_DATA no encontrado.");
    return;
  }

  // =========================================
  // 1. Preprocesamiento geográfico y temporal
  // =========================================
  const STAGE_COLORS = {
    "etapa-1": "#f59e0b",
    "etapa-2": "#2dd4bf",
    "eclipse": "#fb923c",
    "etapa-3": "#a78bfa",
    "etapa-4": "#38bdf8"
  };

  function haversineKm(a, b) {
    const R = 6371;
    const toRad = (d) => (d * Math.PI) / 180;
    const dLat = toRad(b[0] - a[0]);
    const dLon = toRad(b[1] - a[1]);
    const lat1 = toRad(a[0]);
    const lat2 = toRad(b[0]);
    const h =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  const routeSamples = [];
  let accumPathKm = 0; // Distancia total física (tierra + agua) para animar el avance t suavemente
  let accumRoadKm = 0; // SOLO kilómetros manejados en tierra (para cálculo de bencina)
  let accumHrs = 0;
  const totalDeclaredPathKm = DATA.segments.reduce((s, seg) => s + seg.distanceKm, 0);
  const totalRoadOnlyKm = DATA.segments.reduce(
    (s, seg) => s + (seg.mode === "ferry" ? 0 : seg.distanceKm),
    0
  );

  DATA.segments.forEach((seg, segIdx) => {
    const pts = seg.coords;
    const elevs = seg.elevations;
    const isFerry = seg.mode === "ferry";
    const subLens = [];
    let geoSum = 0;

    for (let i = 0; i < pts.length - 1; i++) {
      const d = haversineKm(pts[i], pts[i + 1]);
      subLens.push(d);
      geoSum += d;
    }

    let localKm = 0;
    for (let i = 0; i < pts.length; i++) {
      if (segIdx > 0 && i === 0) continue;
      if (i > 0) {
        const frac = geoSum > 0 ? subLens[i - 1] / geoSum : 1 / (pts.length - 1);
        localKm += frac * seg.distanceKm;
      }
      const segFrac = seg.distanceKm > 0 ? localKm / seg.distanceKm : 0;
      const pathKmNow = accumPathKm + localKm;
      // En barcaza NO se suman kilómetros de manejo (odómetro de bencina congelado)
      const roadKmNow = isFerry ? accumRoadKm : accumRoadKm + localKm;
      const hrsNow = accumHrs + segFrac * seg.durationHrs;

      routeSamples.push({
        lat: pts[i][0],
        lng: pts[i][1],
        elev: elevs[i] ?? 0,
        km: roadKmNow,
        pathKm: pathKmNow,
        hrs: hrsNow,
        t: pathKmNow / totalDeclaredPathKm,
        segIdx,
        dayId: seg.dayId,
        dateLabel: seg.dateLabel,
        stageId: seg.stageId,
        mode: seg.mode,
        routeLabel: seg.routeLabel,
        legTitle: `${seg.from} → ${seg.to}`
      });
    }

    accumPathKm += seg.distanceKm;
    if (!isFerry) accumRoadKm += seg.distanceKm;
    accumHrs += seg.durationHrs;
  });

  if (routeSamples.length > 0) {
    routeSamples[routeSamples.length - 1].t = 1;
  }

  const segmentStartPathKm = [];
  const segmentStartRoadKm = [];
  let runningPathKm = 0;
  let runningRoadKm = 0;
  DATA.segments.forEach((seg, idx) => {
    segmentStartPathKm[idx] = runningPathKm;
    segmentStartRoadKm[idx] = runningRoadKm;
    runningPathKm += seg.distanceKm;
    if (seg.mode !== "ferry") runningRoadKm += seg.distanceKm;
  });

  DATA.milestones.forEach((m) => {
    const seg = DATA.segments[m.segmentIndex];
    const offset = m.progressOffset || 0;
    const pathAtMilestone = segmentStartPathKm[m.segmentIndex] + offset * seg.distanceKm;
    const roadAtMilestone =
      segmentStartRoadKm[m.segmentIndex] +
      (seg.mode === "ferry" ? 0 : offset * seg.distanceKm);
    m.t = Math.min(1, Math.max(0, pathAtMilestone / totalDeclaredPathKm));
    m.computedKm = Math.round(roadAtMilestone);
  });

  function getStateAtProgress(t) {
    const clamped = Math.min(1, Math.max(0, t));
    if (clamped <= 0) return { ...routeSamples[0], t: 0 };
    if (clamped >= 1) return { ...routeSamples[routeSamples.length - 1], t: 1 };

    let lo = 0;
    let hi = routeSamples.length - 1;
    while (lo < hi - 1) {
      const mid = (lo + hi) >> 1;
      if (routeSamples[mid].t <= clamped) lo = mid;
      else hi = mid;
    }

    const a = routeSamples[lo];
    const b = routeSamples[hi];
    const span = b.t - a.t || 1e-6;
    const f = (clamped - a.t) / span;

    return {
      lat: a.lat + (b.lat - a.lat) * f,
      lng: a.lng + (b.lng - a.lng) * f,
      elev: a.elev + (b.elev - a.elev) * f,
      km: a.km + (b.km - a.km) * f,
      hrs: a.hrs + (b.hrs - a.hrs) * f,
      t: clamped,
      segIdx: b.segIdx,
      dayId: b.dayId,
      dateLabel: b.dateLabel,
      stageId: b.stageId,
      mode: b.mode,
      routeLabel: b.routeLabel,
      legTitle: b.legTitle
    };
  }

  function findClosestMilestoneIndex(t) {
    let bestIdx = 0;
    for (let i = 0; i < DATA.milestones.length; i++) {
      if (DATA.milestones[i].t <= t + 0.004) {
        bestIdx = i;
      } else {
        break;
      }
    }
    return bestIdx;
  }

  // =========================================
  // 2. Estado de la Aplicación
  // =========================================
  const state = {
    progress: 0,
    isPlaying: false,
    speed: 1,
    followCamera: true,
    activeDayFilter: "all",
    activeMilestoneIdx: 0,
    activeLayer: "topo",
    lastFrameTime: null,
    isDraggingScrubber: false,
    eclipseSimPlaying: false,
    eclipseSimTimer: null,
    mobileTab: "map",
    activePoiCategories: { copec: true, market: false, photo: false, termas: false },
    poiListFilter: "all",
    kml: 11
  };

  function isMobileViewport() {
    return window.innerWidth <= 820;
  }

  // =========================================
  // 3. Inicialización del Mapa Leaflet
  // =========================================
  const map = L.map("map", {
    center: [-42.95, -72.45],
    zoom: 7,
    zoomControl: false,
    preferCanvas: false
  });

  const baseLayers = {
    topo: L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
      { attribution: "Tiles &copy; Esri — Relieve Patagonia", maxZoom: 16 }
    ),
    satellite: L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      { attribution: "Tiles &copy; Esri — Vista Satelital", maxZoom: 16 }
    )
  };
  baseLayers.topo.addTo(map);
  let activeLeafletLayer = "topo";

  map.on("dragstart", () => {
    if (state.isPlaying && state.followCamera) {
      setFollowCamera(false);
    }
  });

  const routeSegmentLayers = [];
  const allCoordsForBounds = [];

  DATA.segments.forEach((seg) => {
    seg.coords.forEach((c) => allCoordsForBounds.push(c));
    const isFerry = seg.mode === "ferry";
    const isTrek = seg.mode === "trek";
    const baseColor = isFerry ? "#38bdf8" : STAGE_COLORS[seg.stageId] || "#2dd4bf";

    const halo = L.polyline(seg.coords, {
      color: "#041118",
      weight: isFerry ? 7 : 8,
      opacity: 0.55,
      lineCap: "round",
      lineJoin: "round"
    }).addTo(map);

    const line = L.polyline(seg.coords, {
      color: baseColor,
      weight: isFerry ? 3.5 : 4.2,
      opacity: 0.88,
      dashArray: isFerry ? "9, 9" : isTrek ? "5, 6" : null,
      className: isFerry ? "ferry-route-animated" : "",
      lineCap: "round",
      lineJoin: "round"
    }).addTo(map);

    line.bindTooltip(
      `<strong>${seg.dateLabel} · ${seg.from} → ${seg.to}</strong><br/><span style="opacity:0.8">${seg.routeLabel} · ${
        isFerry ? `${seg.distanceKm} km navegación (0 km bencina)` : `${seg.distanceKm} km tierra`
      }</span>`,
      { sticky: true, className: "stop-tooltip" }
    );

    routeSegmentLayers.push({ seg, halo, line });
  });

  const progressGlowLine = L.polyline([], {
    color: "#ffffff",
    weight: 2.2,
    opacity: 0.72,
    dashArray: "4, 6",
    lineCap: "round",
    lineJoin: "round",
    interactive: false
  }).addTo(map);

  // Marcadores de hitos
  const milestoneMarkers = [];
  DATA.milestones.forEach((m, idx) => {
    const icon = createMilestoneIcon(m, idx === 0);
    const marker = L.marker(m.coords, {
      icon,
      zIndexOffset: m.mode === "eclipse" ? 600 : 200 + idx
    }).addTo(map);

    marker.bindTooltip(`${m.dateBadge} · ${m.name}`, {
      direction: "top",
      offset: [0, -14],
      className: "stop-tooltip"
    });

    marker.on("click", () => {
      setSidebarMode("milestones");
      jumpToMilestone(idx, true);
    });

    milestoneMarkers.push(marker);
  });

  function createMilestoneIcon(m, isActive) {
    const ferryCls = m.mode === "ferry" ? "is-ferry" : "";
    const eclipseCls = m.mode === "eclipse" ? "is-eclipse" : "";
    const activeCls = isActive ? "active" : "";
    let symbol = m.order;
    if (m.mode === "ferry") symbol = "⚓";
    if (m.mode === "eclipse") symbol = "☀";
    if (m.mode === "trek") symbol = "⛰";

    const size = m.mode === "eclipse" ? 32 : 28;
    return L.divIcon({
      className: "custom-stop-marker",
      html: `<div class="stop-pin ${m.stageId} ${ferryCls} ${eclipseCls} ${activeCls}">${symbol}</div>`,
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2]
    });
  }

  // Marcador animado del viajero (4x4 / Barcaza / Trekking)
  function createBeaconHtml(mode, km, dateLabel) {
    const isFerry = mode === "ferry";
    const isTrek = mode === "trek";
    let svg = "";
    if (isFerry) {
      svg = `<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor">
        <path d="M20 21c-1.39 0-2.78-.47-4-1.32-2.44 1.71-5.56 1.71-8 0C6.78 20.53 5.39 21 4 21H2v2h2c1.38 0 2.74-.35 4-.99 2.52 1.29 5.48 1.29 8 0 1.26.65 2.62.99 4 .99h2v-2h-2zM3.95 19H4c1.6 0 3.02-.88 4-2 .98 1.12 2.4 2 4 2s3.02-.88 4-2c.98 1.12 2.4 2 4 2h.05l1.89-6.68c.08-.26.06-.54-.06-.78s-.34-.42-.6-.5L20 10.62V6c0-1.1-.9-2-2-2h-3V1H9v3H6c-1.1 0-2 .9-2 2v4.62l-1.29.42c-.26.08-.48.26-.6.5s-.15.52-.06.78L3.95 19zM6 6h12v3.97L12 8 6 9.97V6z"/>
      </svg>`;
    } else if (isTrek) {
      svg = `<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor">
        <path d="M14 6l-3.75 5 2.85 3.8-1.6 1.2C9.81 13.75 7 10 7 10l-6 8h22L14 6z"/>
      </svg>`;
    } else {
      svg = `<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor">
        <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z"/>
      </svg>`;
    }

    const prefix = isFerry ? "BARCAZA" : isTrek ? "QUEULAT" : dateLabel.split("·")[0].trim().toUpperCase();
    return `
      <div class="traveler-beacon-wrap ${mode}">
        <div class="beacon-ripple"></div>
        <div class="beacon-core">${svg}</div>
        <div class="beacon-tag">${prefix} · ${Math.round(km)} km</div>
      </div>
    `;
  }

  let lastBeaconMode = "road";
  const travelerMarker = L.marker(DATA.milestones[0].coords, {
    icon: L.divIcon({
      className: "traveler-marker-host",
      html: createBeaconHtml("road", 0, "Mié 3 Feb"),
      iconSize: [44, 44],
      iconAnchor: [22, 22]
    }),
    zIndexOffset: 1000
  }).addTo(map);

  function fitFullRoute() {
    const mobile = isMobileViewport();
    const sidebarOpen =
      !document.getElementById("sidebar").classList.contains("collapsed") && !mobile;
    if (is3DActive()) {
      fitBounds3D(allCoordsForBounds, sidebarOpen, mobile);
      return;
    }
    map.fitBounds(L.latLngBounds(allCoordsForBounds), {
      paddingTopLeft: [sidebarOpen ? 440 : 28, mobile ? 115 : 105],
      paddingBottomRight: [mobile ? 56 : 155, mobile ? 165 : 145],
      animate: true,
      duration: 0.9
    });
  }

  function fitDayRoute(dayId) {
    if (dayId === "all") {
      fitFullRoute();
      return;
    }
    if (dayId === "dia-3-4") {
      const eclipseM = DATA.milestones.find((m) => m.id === "eclipse-futaleufu");
      if (eclipseM) {
        flyToPoint(eclipseM.coords, 11.2, 0.9);
      }
      return;
    }
    const pts = [];
    DATA.segments
      .filter((s) => s.dayId === dayId)
      .forEach((s) => s.coords.forEach((c) => pts.push(c)));
    if (!pts.length) return;
    const mobile = isMobileViewport();
    const sidebarOpen =
      !document.getElementById("sidebar").classList.contains("collapsed") && !mobile;
    if (is3DActive()) {
      fitBounds3D(pts, sidebarOpen, mobile);
      return;
    }
    map.fitBounds(L.latLngBounds(pts), {
      paddingTopLeft: [sidebarOpen ? 440 : 28, mobile ? 115 : 110],
      paddingBottomRight: [mobile ? 56 : 140, mobile ? 165 : 150],
      animate: true,
      duration: 0.9
    });
  }

  // =========================================
  // 3b. Motor 3D Real (MapLibre GL + AWS Terrarium DEM sin API Key)
  // =========================================
  let map3d = null;
  let map3dLoaded = false;
  let travelerMarker3d = null;
  let travelerEl3d = null;
  const milestoneMarkers3d = [];
  const poiMarkers3d = [];

  function toLngLat(coord) {
    return [coord[1], coord[0]];
  }

  function is3DActive() {
    return state.activeLayer === "terrain3d" && Boolean(map3d);
  }

  function flyToPoint(latLng, zoom = 10.5, durationSec = 0.85) {
    if (is3DActive()) {
      map3d.flyTo({
        center: toLngLat(latLng),
        zoom: Math.max(map3d.getZoom(), zoom),
        pitch: Math.max(map3d.getPitch(), 58),
        duration: durationSec * 1000
      });
    } else {
      map.flyTo(latLng, Math.max(map.getZoom(), zoom), { duration: durationSec });
    }
  }

  function fitBounds3D(coordsLatLng, sidebarOpen, mobile) {
    if (!map3d || !coordsLatLng.length) return;
    const bounds = new maplibregl.LngLatBounds();
    coordsLatLng.forEach((c) => bounds.extend(toLngLat(c)));
    map3d.fitBounds(bounds, {
      padding: {
        top: mobile ? 115 : 105,
        bottom: mobile ? 165 : 150,
        left: sidebarOpen ? 440 : 32,
        right: mobile ? 56 : 150
      },
      pitch: 56,
      bearing: 14,
      duration: 950
    });
  }

  function buildSegmentsGeoJson() {
    return {
      type: "FeatureCollection",
      features: DATA.segments.map((seg) => ({
        type: "Feature",
        properties: {
          id: seg.id,
          dayId: seg.dayId,
          isFerry: seg.mode === "ferry",
          color: seg.mode === "ferry" ? "#38bdf8" : STAGE_COLORS[seg.stageId] || "#2dd4bf",
          opacity: state.activeDayFilter === "all" || seg.dayId === state.activeDayFilter ? 0.95 : 0.24
        },
        geometry: {
          type: "LineString",
          coordinates: seg.coords.map(toLngLat)
        }
      }))
    };
  }

  function initMap3D() {
    if (map3d || typeof maplibregl === "undefined") return;
    const c = map.getCenter();
    const startZoom = Math.max(8.5, Math.min(13, map.getZoom() - 0.3));

    map3d = new maplibregl.Map({
      container: "map3d",
      center: [c.lng, c.lat],
      zoom: startZoom,
      pitch: 62,
      bearing: 16,
      maxPitch: 82,
      antialias: true,
      style: {
        version: 8,
        sources: {
          "esri-sat": {
            type: "raster",
            tiles: [
              "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            ],
            tileSize: 256,
            maxzoom: 17,
            attribution: "Imagery &copy; Esri · Terreno 3D AWS Terrarium"
          },
          "esri-labels": {
            type: "raster",
            tiles: [
              "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}"
            ],
            tileSize: 256,
            maxzoom: 16
          },
          "terrarium-dem": {
            type: "raster-dem",
            tiles: [
              "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"
            ],
            tileSize: 256,
            maxzoom: 15,
            encoding: "terrarium"
          }
        },
        layers: [
          { id: "esri-sat-layer", type: "raster", source: "esri-sat" },
          {
            id: "hills-3d",
            type: "hillshade",
            source: "terrarium-dem",
            paint: {
              "hillshade-shadow-color": "#050d14",
              "hillshade-exaggeration": 0.35
            }
          },
          { id: "esri-labels-layer", type: "raster", source: "esri-labels", paint: { "raster-opacity": 0.85 } }
        ],
        terrain: { source: "terrarium-dem", exaggeration: 1.75 },
        sky: {}
      }
    });

    map3d.on("dragstart", () => {
      if (state.isPlaying && state.followCamera) setFollowCamera(false);
    });

    map3d.on("load", () => {
      map3dLoaded = true;

      map3d.addSource("route-segments-3d", {
        type: "geojson",
        data: buildSegmentsGeoJson()
      });

      map3d.addLayer({
        id: "route-casing-3d",
        type: "line",
        source: "route-segments-3d",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": "#041118",
          "line-width": 7,
          "line-opacity": ["*", ["get", "opacity"], 0.65]
        }
      });

      map3d.addLayer({
        id: "route-road-3d",
        type: "line",
        source: "route-segments-3d",
        filter: ["==", ["get", "isFerry"], false],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": ["get", "color"],
          "line-width": 4.2,
          "line-opacity": ["get", "opacity"]
        }
      });

      map3d.addLayer({
        id: "route-ferry-3d",
        type: "line",
        source: "route-segments-3d",
        filter: ["==", ["get", "isFerry"], true],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": "#38bdf8",
          "line-width": 3.8,
          "line-dasharray": [2.2, 2.2],
          "line-opacity": ["get", "opacity"]
        }
      });

      map3d.addSource("route-progress-3d", {
        type: "geojson",
        data: { type: "Feature", geometry: { type: "LineString", coordinates: [] } }
      });

      map3d.addLayer({
        id: "route-progress-layer-3d",
        type: "line",
        source: "route-progress-3d",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": "#ffffff",
          "line-width": 2.2,
          "line-dasharray": [1.5, 2],
          "line-opacity": 0.78
        }
      });

      // Marcadores de hitos en 3D
      DATA.milestones.forEach((m, idx) => {
        const el = document.createElement("div");
        el.className = "custom-stop-marker";
        const ferryCls = m.mode === "ferry" ? "is-ferry" : "";
        const eclipseCls = m.mode === "eclipse" ? "is-eclipse" : "";
        let symbol = m.order;
        if (m.mode === "ferry") symbol = "⚓";
        if (m.mode === "eclipse") symbol = "☀";
        if (m.mode === "trek") symbol = "⛰";
        el.innerHTML = `<div class="stop-pin ${m.stageId} ${ferryCls} ${eclipseCls} ${
          idx === state.activeMilestoneIdx ? "active" : ""
        }" title="${m.dateBadge} · ${m.name}">${symbol}</div>`;
        el.style.cursor = "pointer";
        el.addEventListener("click", (e) => {
          e.stopPropagation();
          if (!isMobileViewport()) setSidebarMode("milestones");
          jumpToMilestone(idx, true);
        });
        const mk = new maplibregl.Marker({ element: el }).setLngLat(toLngLat(m.coords)).addTo(map3d);
        milestoneMarkers3d.push({ mk, el });
      });

      // Marcador viajero animado en 3D
      const cur = getStateAtProgress(state.progress);
      travelerEl3d = document.createElement("div");
      travelerEl3d.className = "traveler-marker-host";
      travelerEl3d.innerHTML = createBeaconHtml(cur.mode, cur.km, cur.dateLabel);
      travelerMarker3d = new maplibregl.Marker({ element: travelerEl3d })
        .setLngLat(toLngLat([cur.lat, cur.lng]))
        .addTo(map3d);

      // Marcadores POIs en 3D
      if (DATA.pois && DATA.poiCategories) {
        DATA.pois.forEach((poi) => {
          const cat = DATA.poiCategories.find((catObj) => catObj.id === poi.category);
          const el = document.createElement("div");
          el.className = "poi-marker-host";
          el.innerHTML = `<div class="poi-pin cat-${poi.category}" title="${poi.name}">${cat ? cat.icon : "📍"}</div>`;
          el.style.cursor = "pointer";
          const legBadge =
            poi.category === "copec" && poi.legKm > 0
              ? `<div class="poi-fuel-leg">+${poi.legKm} km tierra desde Copec anterior</div>`
              : "";
          const popupHtml = `
            <div class="poi-pop-kicker">${cat ? `${cat.icon} ${cat.label.toUpperCase()}` : "POI"} · km ${poi.roadKm} tierra</div>
            <div class="poi-pop-title">${poi.name}</div>
            <div class="poi-pop-addr">${poi.address}</div>
            <div class="poi-pop-desc">${poi.detail}</div>
            ${legBadge}
          `;
          const popup = new maplibregl.Popup({ offset: 18 }).setHTML(popupHtml);
          const mk = new maplibregl.Marker({ element: el })
            .setLngLat(toLngLat(poi.coords))
            .setPopup(popup);
          if (state.activePoiCategories[poi.category]) mk.addTo(map3d);
          poiMarkers3d.push({ id: poi.id, category: poi.category, mk });
        });
      }

      updateVisualsForProgress(state.progress, false);
    });
  }

  function sync3DRouteFilter() {
    if (map3d && map3dLoaded && map3d.getSource("route-segments-3d")) {
      map3d.getSource("route-segments-3d").setData(buildSegmentsGeoJson());
    }
  }

  function sync3DPoiVisibility(catId, visible) {
    if (!map3d) return;
    poiMarkers3d.forEach((entry) => {
      if (entry.category === catId) {
        if (visible) entry.mk.addTo(map3d);
        else entry.mk.remove();
      }
    });
  }

  // =========================================
  // 4. Referencias del DOM
  // =========================================
  const dom = {
    sidebar: document.getElementById("sidebar"),
    toggleSidebarBtn: document.getElementById("toggleSidebarBtn"),
    dayTabs: document.getElementById("dayTabs"),
    viewPlanBtn: document.getElementById("viewPlanBtn"),
    viewMilestonesBtn: document.getElementById("viewMilestonesBtn"),
    viewPoisBtn: document.getElementById("viewPoisBtn"),
    plannerView: document.getElementById("plannerView"),
    milestonesView: document.getElementById("milestonesView"),
    poisView: document.getElementById("poisView"),
    mapPoiBar: document.getElementById("mapPoiBar"),
    poiFilterChips: document.getElementById("poiFilterChips"),
    poiListContainer: document.getElementById("poiListContainer"),
    kmlInput: document.getElementById("kmlInput"),
    fuelTotalLiters: document.getElementById("fuelTotalLiters"),
    fuelLongestLeg: document.getElementById("fuelLongestLeg"),
    dailyPlanContainer: document.getElementById("dailyPlanContainer"),
    plannerProgressLabel: document.getElementById("plannerProgressLabel"),
    plannerProgressFill: document.getElementById("plannerProgressFill"),
    toggleAllDaysBtn: document.getElementById("toggleAllDaysBtn"),
    expandFullPlanBtn: document.getElementById("expandFullPlanBtn"),
    printPlanBtn: document.getElementById("printPlanBtn"),
    cardViewOnMapBtn: document.getElementById("cardViewOnMapBtn"),
    mobileLayerCycleBtn: document.getElementById("mobileLayerCycleBtn"),
    mobileLayerLabel: document.getElementById("mobileLayerLabel"),
    mobileLiveChip: document.getElementById("mobileLiveChip"),
    mobileChipDate: document.getElementById("mobileChipDate"),
    mobileChipLeg: document.getElementById("mobileChipLeg"),
    mobileSpeedCycleBtn: document.getElementById("mobileSpeedCycleBtn"),
    mobileBottomNav: document.getElementById("mobileBottomNav"),
    playbackDeck: document.querySelector(".playback-deck"),

    hudDate: document.getElementById("hudDate"),
    hudLegName: document.getElementById("hudLegName"),
    hudModeBadge: document.getElementById("hudModeBadge"),
    hudModeText: document.getElementById("hudModeText"),
    hudCoords: document.getElementById("hudCoords"),

    cardImage: document.getElementById("cardImage"),
    cardStageBadge: document.getElementById("cardStageBadge"),
    cardRegionBadge: document.getElementById("cardRegionBadge"),
    cardTag: document.getElementById("cardTag"),
    cardTitle: document.getElementById("cardTitle"),
    cardKm: document.getElementById("cardKm"),
    cardElev: document.getElementById("cardElev"),
    cardMode: document.getElementById("cardMode"),
    cardSummary: document.getElementById("cardSummary"),
    cardHighlights: document.getElementById("cardHighlights"),
    cardEclipseCta: document.getElementById("cardEclipseCta"),
    cardTipBox: document.getElementById("cardTipBox"),
    cardTip: document.getElementById("cardTip"),

    milestoneList: document.getElementById("milestoneList"),
    timelineCount: document.getElementById("timelineCount"),

    playPauseBtn: document.getElementById("playPauseBtn"),
    playIcon: document.getElementById("playIcon"),
    pauseIcon: document.getElementById("pauseIcon"),
    playBtnLabel: document.getElementById("playBtnLabel"),
    prevStopBtn: document.getElementById("prevStopBtn"),
    nextStopBtn: document.getElementById("nextStopBtn"),

    odoKm: document.getElementById("odoKm"),
    odoTime: document.getElementById("odoTime"),
    odoElev: document.getElementById("odoElev"),
    odoPct: document.getElementById("odoPct"),

    scrubber: document.getElementById("elevationScrubber"),
    elevationSvg: document.getElementById("elevationSvg"),
    playhead: document.getElementById("scrubberPlayhead"),
    scrubberTooltip: document.getElementById("scrubberHoverTooltip"),

    map3dEl: document.getElementById("map3d"),
    controls3dStack: document.getElementById("controls3dStack"),
    rotate3dBtn: document.getElementById("rotate3dBtn"),
    pitch3dBtn: document.getElementById("pitch3dBtn"),
    fitAllBtn: document.getElementById("fitAllBtn"),
    followToggleBtn: document.getElementById("followToggleBtn"),

    openEclipseBtn: document.getElementById("openEclipseBtn"),
    closeEclipseBtn: document.getElementById("closeEclipseBtn"),
    eclipseModal: document.getElementById("eclipseModal"),
    eclipseSky: document.getElementById("eclipseSky"),
    moonDisc: document.getElementById("moonDisc"),
    simPhaseLabel: document.getElementById("simPhaseLabel"),
    simClock: document.getElementById("simClock"),
    simCoverage: document.getElementById("simCoverage"),
    eclipseSlider: document.getElementById("eclipseSlider"),
    simPlayBtn: document.getElementById("simPlayBtn"),
    eclipseSpotsList: document.getElementById("eclipseSpotsList"),
    eclipseSafetyText: document.getElementById("eclipseSafetyText"),

    openGuideBtn: document.getElementById("openGuideBtn"),
    closeGuideBtn: document.getElementById("closeGuideBtn"),
    guideModal: document.getElementById("guideModal"),
    dailyScheduleList: document.getElementById("dailyScheduleList"),
    ferryGuideList: document.getElementById("ferryGuideList")
  };

  // =========================================
  // 5. Renderizado de UI
  // =========================================
  function renderDayTabs() {
    dom.dayTabs.innerHTML = DATA.days
      .map(
        (d) => `
        <button class="day-tab ${d.id === state.activeDayFilter ? "active" : ""}" data-day="${d.id}" role="tab" aria-selected="${d.id === state.activeDayFilter}">
          <span class="tab-kicker">${d.kicker}</span>
          <span class="tab-title">${d.title}</span>
        </button>
      `
      )
      .join("");

    dom.dayTabs.querySelectorAll(".day-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        selectDayFilter(tab.dataset.day);
      });
    });
  }

  function selectDayFilter(dayId) {
    state.activeDayFilter = dayId;
    dom.dayTabs.querySelectorAll(".day-tab").forEach((t) => {
      const isAct = t.dataset.day === dayId;
      t.classList.toggle("active", isAct);
      t.setAttribute("aria-selected", isAct ? "true" : "false");
    });

    routeSegmentLayers.forEach(({ seg, line, halo }) => {
      const match = dayId === "all" || seg.dayId === dayId;
      line.setStyle({ opacity: match ? 0.92 : 0.2 });
      halo.setStyle({ opacity: match ? 0.55 : 0.1 });
    });
    sync3DRouteFilter();

    renderMilestoneList();
    renderDailyPlanner();
    fitDayRoute(dayId);

    if (dayId !== "all") {
      const firstIdx = DATA.milestones.findIndex((m) => m.dayId === dayId);
      if (firstIdx >= 0) {
        state.activeMilestoneIdx = firstIdx;
        updateVisualsForProgress(DATA.milestones[firstIdx].t, false);
        renderActiveMilestoneCard(firstIdx);
      }
    }
  }

  function renderMilestoneList() {
    dom.milestoneList.innerHTML = "";
    const filtered = DATA.milestones
      .map((m, idx) => ({ m, idx }))
      .filter(({ m }) => state.activeDayFilter === "all" || m.dayId === state.activeDayFilter);

    dom.timelineCount.textContent = `${filtered.length} hitos`;

    filtered.forEach(({ m, idx }) => {
      const li = document.createElement("li");
      li.className = `milestone-item ${m.stageId} ${m.mode === "ferry" ? "is-ferry" : ""} ${
        m.mode === "eclipse" ? "is-eclipse" : ""
      } ${idx === state.activeMilestoneIdx ? "active" : ""}`;
      li.dataset.index = idx;

      const symbol =
        m.mode === "ferry" ? "⚓" : m.mode === "eclipse" ? "☀" : m.mode === "trek" ? "⛰" : m.order;

      const miniBadge =
        m.mode === "ferry"
          ? '<span class="ferry-pill-mini">Barcaza</span>'
          : m.mode === "trek"
          ? '<span class="trek-pill-mini">Trekking</span>'
          : "";

      li.innerHTML = `
        <div class="milestone-rail">
          <div class="milestone-num">${symbol}</div>
        </div>
        <div class="milestone-info">
          <div class="milestone-row-top">
            <span class="milestone-name">${m.name}</span>
            <span class="milestone-date-pill">${m.dateBadge}</span>
          </div>
          <div class="milestone-sub">
            ${miniBadge}
            <span>${m.computedKm} km · ${m.region}</span>
          </div>
        </div>
      `;

      li.addEventListener("click", () => {
        jumpToMilestone(idx, true);
      });

      dom.milestoneList.appendChild(li);
    });
  }

  function renderActiveMilestoneCard(idx) {
    const m = DATA.milestones[idx];
    if (!m) return;

    dom.cardImage.src = m.image;
    dom.cardImage.alt = m.name;

    dom.cardStageBadge.textContent = m.dateBadge;
    dom.cardStageBadge.className = `stage-pill ${m.stageId}`;
    dom.cardRegionBadge.textContent = m.region;
    dom.cardTag.textContent = m.tag;
    dom.cardTitle.textContent = m.name;

    dom.cardKm.textContent = `${m.computedKm} km`;
    dom.cardElev.textContent = `${m.elevation} m`;

    const modeMap = {
      road: "Ruta Terrestre",
      ferry: "Barcaza Fiordo",
      eclipse: "Eclipse Anular",
      trek: "Trekking 6 km"
    };
    dom.cardMode.textContent = modeMap[m.mode] || "Terrestre";
    dom.cardSummary.textContent = m.summary;

    dom.cardHighlights.innerHTML = m.highlights
      .map((h) => `<span class="highlight-chip">${h}</span>`)
      .join("");

    // Botón directo al simulador de eclipse en el hito del 6 de febrero
    dom.cardEclipseCta.classList.toggle("hidden", m.mode !== "eclipse");

    // Resaltar advertencias (CONAF lunes Queulat / seguridad eclipse)
    const isWarning = m.id === "ventisquero-colgante" || m.id === "eclipse-futaleufu";
    dom.cardTipBox.classList.toggle("warning", isWarning);
    dom.cardTip.textContent = m.tip;

    document.querySelectorAll(".milestone-item").forEach((el) => {
      el.classList.toggle("active", Number(el.dataset.index) === idx);
    });

    const activeEl = dom.milestoneList.querySelector(`.milestone-item[data-index="${idx}"]`);
    if (activeEl) {
      activeEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    milestoneMarkers.forEach((marker, i) => {
      marker.setIcon(createMilestoneIcon(DATA.milestones[i], i === idx));
    });
    milestoneMarkers3d.forEach(({ el }, i) => {
      const pin = el.querySelector(".stop-pin");
      if (pin) pin.classList.toggle("active", i === idx);
    });
  }

  function renderElevationProfileSvg() {
    const W = 1000;
    const H = 58;
    const maxElev = 470;
    const padTop = 8;
    const baseY = H - 2;

    const pts = routeSamples.map((s) => ({
      x: s.t * W,
      y: baseY - (s.elev / maxElev) * (baseY - padTop)
    }));

    let ferryRects = "";
    DATA.segments.forEach((seg, idx) => {
      if (seg.mode === "ferry") {
        const startT = segmentStartPathKm[idx] / totalDeclaredPathKm;
        const endT = (segmentStartPathKm[idx] + seg.distanceKm) / totalDeclaredPathKm;
        const x1 = startT * W;
        const width = Math.max(4, (endT - startT) * W);
        ferryRects += `
          <rect x="${x1.toFixed(1)}" y="0" width="${width.toFixed(1)}" height="${H}" fill="rgba(56, 189, 248, 0.18)" />
          <line x1="${x1.toFixed(1)}" y1="${baseY - 2}" x2="${(x1 + width).toFixed(1)}" y2="${baseY - 2}" stroke="#38bdf8" stroke-width="3" stroke-dasharray="4 3" />
        `;
      }
    });

    const lineD = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
    const areaD = `${lineD} L${W},${baseY} L0,${baseY} Z`;

    const stopDots = DATA.milestones
      .map((m) => {
        const x = (m.t * W).toFixed(1);
        const y = (baseY - (m.elevation / maxElev) * (baseY - padTop)).toFixed(1);
        const fill = m.mode === "ferry" ? "#38bdf8" : STAGE_COLORS[m.stageId] || "#2dd4bf";
        const r = m.mode === "eclipse" ? 5 : 3.2;
        return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="#091216" stroke-width="1.3" />`;
      })
      .join("");

    dom.elevationSvg.innerHTML = `
      <defs>
        <linearGradient id="elevFillGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#2dd4bf" stop-opacity="0.45" />
          <stop offset="100%" stop-color="#0284c7" stop-opacity="0.04" />
        </linearGradient>
        <clipPath id="progressClip">
          <rect id="progressClipRect" x="0" y="0" width="0" height="${H}" />
        </clipPath>
      </defs>
      ${ferryRects}
      <path d="${areaD}" fill="rgba(148, 163, 184, 0.10)" />
      <path d="${lineD}" fill="none" stroke="rgba(148, 163, 184, 0.42)" stroke-width="1.8" />
      <g clip-path="url(#progressClip)">
        <path d="${areaD}" fill="url(#elevFillGrad)" />
        <path d="${lineD}" fill="none" stroke="#2dd4bf" stroke-width="2.4" />
      </g>
      ${stopDots}
    `;
  }

  // =========================================
  // 5b. Planificación Horaria Día a Día (Checklist + Mapa)
  // =========================================
  const CHECKLIST_STORAGE_KEY = "carretera_austral_2027_checks_v1";
  let checkedItems = {};
  try {
    checkedItems = JSON.parse(localStorage.getItem(CHECKLIST_STORAGE_KEY) || "{}");
  } catch (_) {
    checkedItems = {};
  }

  function saveCheckedItems() {
    try {
      localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(checkedItems));
    } catch (_) {}
  }

  function setSidebarMode(mode) {
    const isPlan = mode === "plan";
    const isPois = mode === "pois";
    const isMilestones = !isPlan && !isPois;

    dom.plannerView.classList.toggle("hidden", !isPlan);
    dom.milestonesView.classList.toggle("hidden", !isMilestones);
    if (dom.poisView) dom.poisView.classList.toggle("hidden", !isPois);

    dom.viewPlanBtn.classList.toggle("active", isPlan);
    dom.viewMilestonesBtn.classList.toggle("active", isMilestones);
    if (dom.viewPoisBtn) dom.viewPoisBtn.classList.toggle("active", isPois);

    dom.viewPlanBtn.setAttribute("aria-selected", isPlan ? "true" : "false");
    dom.viewMilestonesBtn.setAttribute("aria-selected", isMilestones ? "true" : "false");
    if (dom.viewPoisBtn) dom.viewPoisBtn.setAttribute("aria-selected", isPois ? "true" : "false");
  }

  function buildDayPlanCardHtml(dayObj, dayIndex, interactive = true) {
    const slotsHtml = dayObj.items
      .map((item, itemIdx) => {
        const key = `${dayIndex}-${itemIdx}`;
        const isDone = Boolean(checkedItems[key]);
        return `
          <li class="plan-slot type-${item.type} ${isDone ? "done" : ""}" data-key="${key}">
            ${
              interactive
                ? `<input type="checkbox" class="slot-check" data-key="${key}" ${isDone ? "checked" : ""} aria-label="Marcar ${item.title}" />`
                : ""
            }
            <span class="slot-time">${item.time}</span>
            <div class="slot-body" data-milestone="${item.milestoneId || ""}" data-eclipse="${item.openEclipse ? "1" : ""}">
              <div class="slot-title">${item.title}</div>
              <div class="slot-desc">${item.desc}</div>
            </div>
          </li>
        `;
      })
      .join("");

    const bgStyle = dayObj.image ? `style="background-image:url('${dayObj.image}')"` : "";
    return `
      <article class="plan-day-card ${dayObj.isEclipseDay ? "is-eclipse-day" : ""}" data-day-index="${dayIndex}">
        <header class="plan-day-head" ${bgStyle} data-day="${dayObj.dayId}" data-milestone="${dayObj.milestoneId || ""}">
          <div class="plan-day-head-top">
            <span class="plan-date-chip" style="background:${dayObj.color}">${dayObj.date}</span>
            <div class="plan-head-meta">
              <span class="plan-overnight">Noche: ${dayObj.overnight}</span>
              ${
                interactive
                  ? `<button type="button" class="plan-chevron" aria-label="Expandir o contraer día" title="Expandir o contraer">▾</button>`
                  : ""
              }
            </div>
          </div>
          <h4 class="plan-day-title">${dayObj.title}</h4>
          <p class="plan-day-sub">${dayObj.subtitle}</p>
        </header>
        <ul class="plan-slots">${slotsHtml}</ul>
      </article>
    `;
  }

  function updatePlannerProgressCounter() {
    let total = 0;
    let done = 0;
    DATA.dailyPlan.forEach((d, dIdx) => {
      d.items.forEach((_, iIdx) => {
        total += 1;
        if (checkedItems[`${dIdx}-${iIdx}`]) done += 1;
      });
    });
    if (dom.plannerProgressLabel) {
      dom.plannerProgressLabel.textContent = `${done} / ${total} actividades listas`;
    }
    if (dom.plannerProgressFill) {
      const pct = total > 0 ? Math.round((done / total) * 100) : 0;
      dom.plannerProgressFill.style.width = `${pct}%`;
    }
  }

  function renderDailyPlanner() {
    if (!dom.dailyPlanContainer || !DATA.dailyPlan) return;

    const filteredDays = DATA.dailyPlan
      .map((d, origIdx) => ({ d, origIdx }))
      .filter(({ d }) => state.activeDayFilter === "all" || d.dayId === state.activeDayFilter);

    dom.dailyPlanContainer.innerHTML = filteredDays
      .map(({ d, origIdx }) => buildDayPlanCardHtml(d, origIdx, true))
      .join("");

    if (dom.toggleAllDaysBtn) {
      dom.toggleAllDaysBtn.textContent = "Contraer";
    }

    updatePlannerProgressCounter();

    // Checkboxes persistentes
    dom.dailyPlanContainer.querySelectorAll(".slot-check").forEach((cb) => {
      cb.addEventListener("change", (e) => {
        const key = e.target.dataset.key;
        checkedItems[key] = e.target.checked;
        saveCheckedItems();
        const slotEl = e.target.closest(".plan-slot");
        if (slotEl) slotEl.classList.toggle("done", e.target.checked);
        updatePlannerProgressCounter();
      });
    });

    // Botón chevron para expandir/contraer cada día
    dom.dailyPlanContainer.querySelectorAll(".plan-chevron").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const card = btn.closest(".plan-day-card");
        if (card) card.classList.toggle("collapsed");
      });
    });

    // Clic en actividad: en móvil cambia a la pestaña Mapa y vuela al hito (o abre el simulador del eclipse)
    dom.dailyPlanContainer.querySelectorAll(".slot-body").forEach((body) => {
      body.addEventListener("click", () => {
        if (body.dataset.eclipse === "1") {
          openEclipseModal();
          return;
        }
        const mId = body.dataset.milestone;
        if (mId) {
          const idx = DATA.milestones.findIndex((m) => m.id === mId);
          if (idx >= 0) {
            if (isMobileViewport()) setMobileTab("map");
            jumpToMilestone(idx, true);
          }
        }
      });
    });

    // Clic en cabecera de día: alterna colapso si ya estamos en "Todo el Viaje" o enfoca el mapa
    dom.dailyPlanContainer.querySelectorAll(".plan-day-head").forEach((head) => {
      head.addEventListener("click", () => {
        const dayId = head.dataset.day;
        if (dayId) {
          if (isMobileViewport()) setMobileTab("map");
          fitDayRoute(dayId);
        }
      });
    });
  }

  // =========================================
  // 5c. Puntos de Interés (Copec, Súper, Fotos, Termas) + Calculadora Bencina
  // =========================================
  const poiLayerGroups = {};
  const poiMarkersById = {};

  function initPoiMapLayers() {
    if (!DATA.poiCategories || !DATA.pois) return;

    DATA.poiCategories.forEach((cat) => {
      poiLayerGroups[cat.id] = L.layerGroup();
      if (state.activePoiCategories[cat.id]) {
        poiLayerGroups[cat.id].addTo(map);
      }
    });

    DATA.pois.forEach((poi) => {
      const cat = DATA.poiCategories.find((c) => c.id === poi.category);
      const icon = L.divIcon({
        className: "poi-marker-host",
        html: `<div class="poi-pin cat-${poi.category}" title="${poi.name}">${cat ? cat.icon : "📍"}</div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14]
      });

      const legBadge =
        poi.category === "copec" && poi.legKm > 0
          ? `<div class="poi-fuel-leg">+${poi.legKm} km tierra desde Copec anterior</div>`
          : "";

      const popupHtml = `
        <div class="poi-pop-kicker">${cat ? `${cat.icon} ${cat.label.toUpperCase()}` : "POI"} · km ${poi.roadKm} tierra</div>
        <div class="poi-pop-title">${poi.name}</div>
        <div class="poi-pop-addr">${poi.address}</div>
        <div class="poi-pop-desc">${poi.detail}</div>
        ${legBadge}
      `;

      const marker = L.marker(poi.coords, { icon, zIndexOffset: 420 })
        .bindPopup(popupHtml, { className: "poi-popup", offset: [0, -10] });

      if (poiLayerGroups[poi.category]) {
        marker.addTo(poiLayerGroups[poi.category]);
      }
      poiMarkersById[poi.id] = marker;
    });
  }

  function togglePoiCategoryOnMap(catId, forceOn = null) {
    const next = forceOn !== null ? forceOn : !state.activePoiCategories[catId];
    state.activePoiCategories[catId] = next;
    const grp = poiLayerGroups[catId];
    if (grp) {
      if (next && !map.hasLayer(grp)) grp.addTo(map);
      if (!next && map.hasLayer(grp)) map.removeLayer(grp);
    }
    sync3DPoiVisibility(catId, next);
    renderMapPoiBar();
  }

  function renderMapPoiBar() {
    if (!dom.mapPoiBar || !DATA.poiCategories) return;
    dom.mapPoiBar.innerHTML = DATA.poiCategories
      .map((cat) => {
        const count = DATA.pois.filter((p) => p.category === cat.id).length;
        const active = Boolean(state.activePoiCategories[cat.id]);
        return `
          <button class="map-poi-chip ${active ? "active" : ""}" data-poi-cat="${cat.id}" style="--poi-color:${cat.color}" title="Mostrar u ocultar ${cat.label} en el mapa">
            <span>${cat.icon}</span>
            <span>${cat.label}</span>
            <span class="poi-count-badge">${count}</span>
          </button>
        `;
      })
      .join("");

    dom.mapPoiBar.querySelectorAll(".map-poi-chip").forEach((btn) => {
      btn.addEventListener("click", () => togglePoiCategoryOnMap(btn.dataset.poiCat));
    });
  }

  function updateFuelEstimator() {
    const kml = Math.max(4, Math.min(30, Number(state.kml) || 11));
    const exactLiters = totalRoadOnlyKm / kml;
    const marginLiters = exactLiters * 1.15;
    const longestLegKm = 153; // Chaitén → Futaleufú
    const longestLiters = longestLegKm / kml;

    if (dom.fuelTotalLiters) {
      dom.fuelTotalLiters.textContent = `${Math.ceil(exactLiters)} L`;
    }
    if (dom.fuelLongestLeg) {
      dom.fuelLongestLeg.textContent = `Tramo más largo entre Copec: Chaitén → Futaleufú (${longestLegKm} km ≈ ${longestLiters.toFixed(
        1
      )} L). Con margen +15% ripio/desvíos: ~${Math.ceil(marginLiters)} L.`;
    }
    renderPoiList();
  }

  function renderPoiFilterChips() {
    if (!dom.poiFilterChips || !DATA.poiCategories) return;
    const chips = [
      { id: "all", label: "Todos", icon: "📍", color: "#2dd4bf" },
      ...DATA.poiCategories
    ];
    dom.poiFilterChips.innerHTML = chips
      .map((c) => {
        const active = state.poiListFilter === c.id;
        return `
          <button class="map-poi-chip ${active ? "active" : ""}" data-list-cat="${c.id}" style="--poi-color:${c.color}">
            <span>${c.icon}</span>
            <span>${c.label}</span>
          </button>
        `;
      })
      .join("");

    dom.poiFilterChips.querySelectorAll(".map-poi-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.poiListFilter = btn.dataset.listCat;
        if (state.poiListFilter !== "all") {
          togglePoiCategoryOnMap(state.poiListFilter, true);
        }
        renderPoiFilterChips();
        renderPoiList();
      });
    });
  }

  function renderPoiList() {
    if (!dom.poiListContainer || !DATA.pois) return;
    const kml = Math.max(4, Math.min(30, Number(state.kml) || 11));
    const filtered = DATA.pois.filter(
      (p) => state.poiListFilter === "all" || p.category === state.poiListFilter
    );

    dom.poiListContainer.innerHTML = filtered
      .map((poi) => {
        const cat = DATA.poiCategories.find((c) => c.id === poi.category);
        const legInfo =
          poi.category === "copec" && poi.legKm > 0
            ? `<span class="poi-fuel-leg">+${poi.legKm} km tierra · ≈ ${(poi.legKm / kml).toFixed(1)} L desde Copec anterior</span>`
            : "";

        return `
          <article class="poi-card cat-${poi.category}" data-poi-id="${poi.id}" data-poi-cat="${poi.category}">
            <div class="poi-card-icon">${cat ? cat.icon : "📍"}</div>
            <div class="poi-card-body">
              <div class="poi-card-top">
                <span class="poi-card-name">${poi.name}</span>
                <span class="poi-km-pill">km ${poi.roadKm}</span>
              </div>
              <div class="poi-card-addr">${poi.address}</div>
              <div class="poi-card-desc">${poi.detail}</div>
              ${legInfo}
            </div>
          </article>
        `;
      })
      .join("");

    dom.poiListContainer.querySelectorAll(".poi-card").forEach((card) => {
      card.addEventListener("click", () => {
        const id = card.dataset.poiId;
        const cat = card.dataset.poiCat;
        const poi = DATA.pois.find((p) => p.id === id);
        if (!poi) return;
        togglePoiCategoryOnMap(cat, true);
        if (isMobileViewport()) setMobileTab("map");
        if (is3DActive()) {
          flyToPoint(poi.coords, 12.2, 0.9);
          const found3d = poiMarkers3d.find((p) => p.id === id);
          if (found3d) setTimeout(() => found3d.mk.togglePopup(), 500);
        } else {
          map.flyTo(poi.coords, 12, { duration: 0.85 });
          const marker = poiMarkersById[id];
          if (marker) {
            setTimeout(() => marker.openPopup(), 450);
          }
        }
      });
    });
  }

  function renderModalsContent() {
    // Planificación horaria completa en el modal
    dom.dailyScheduleList.innerHTML = DATA.dailyPlan
      .map((d, origIdx) => buildDayPlanCardHtml(d, origIdx, false))
      .join("");

    dom.ferryGuideList.innerHTML = DATA.ferryGuide
      .map(
        (f) => `
        <article class="ferry-card">
          <h4>${f.name}</h4>
          <span class="ferry-route">${f.route}</span>
          <p class="ferry-meta"><strong>Duración:</strong> ${f.duration}<br/>${f.note}</p>
          <div class="ferry-booking"><strong>Reserva:</strong> ${f.booking}</div>
        </article>
      `
      )
      .join("");

    // Contenido modal eclipse
    dom.eclipseSpotsList.innerHTML = DATA.eclipse.bestSpots
      .map((s) => `<li>${s}</li>`)
      .join("");
    dom.eclipseSafetyText.textContent = DATA.eclipse.safetyNote;
  }

  // =========================================
  // 6. Simulador Interactivo del Eclipse (6 Feb 2027)
  // =========================================
  function updateEclipseSimulation(val) {
    const pct = Math.max(0, Math.min(100, Number(val)));
    dom.eclipseSlider.value = pct;

    // 10:22 (622 min) -> 13:34 (814 min) = 192 min totales
    // Máximo exacto en 11:55 (715 min) => ajustamos mapeo por tramos para precisión horaria
    let totalMinutes;
    if (pct <= 50) {
      totalMinutes = 622 + (pct / 50) * (715 - 622); // 10:22 -> 11:55
    } else {
      totalMinutes = 715 + ((pct - 50) / 50) * (814 - 715); // 11:55 -> 13:34
    }
    const hh = Math.floor(totalMinutes / 60);
    const mm = Math.round(totalMinutes % 60);
    const clockStr = `${String(hh).padStart(2, "0")}:${String(mm === 60 ? 0 : mm).padStart(2, "0")} hrs CLST`;

    // Desplazamiento visual de la Luna sobre el Sol (-105px a +105px)
    const offsetPx = ((pct - 50) / 50) * 104;
    const offsetY = ((pct - 50) / 50) * -20;
    dom.moonDisc.style.transform = `translate(${offsetPx.toFixed(1)}px, ${offsetY.toFixed(1)}px)`;

    // Cobertura aproximada (0% en extremos, ~96% en 50%)
    const distFromCenter = Math.abs(pct - 50) / 50;
    const coverage = Math.max(0, Math.round((1 - distFromCenter) * 96));

    let phaseTitle = "Fase Parcial Creciente";
    const isAnnular = pct >= 46 && pct <= 54;
    if (pct <= 1) phaseTitle = "Inicio Eclipse Parcial (C1)";
    else if (pct >= 49 && pct <= 51) phaseTitle = "🔥 Máximo · Anillo de Fuego Perfecto";
    else if (isAnnular) phaseTitle = "🔥 Fase Anular · Anillo de Fuego";
    else if (pct >= 99) phaseTitle = "Fin del Eclipse Parcial (C4)";
    else if (pct > 54) phaseTitle = "Fase Parcial Decreciente";

    dom.eclipseSky.classList.toggle("annular-peak", isAnnular);
    dom.simPhaseLabel.textContent = phaseTitle;
    dom.simClock.textContent = clockStr;
    dom.simCoverage.textContent = isAnnular
      ? `Cobertura solar: ~96% · Anillo visible (7m 29s)`
      : `Cobertura solar estimada: ~${coverage}%`;

    // Resaltar tick cercano
    const ticks = document.querySelectorAll(".phase-tick");
    let closestTick = ticks[0];
    let minDiff = 999;
    ticks.forEach((t) => {
      const diff = Math.abs(Number(t.dataset.val) - pct);
      if (diff < minDiff) {
        minDiff = diff;
        closestTick = t;
      }
      t.classList.remove("active");
    });
    if (closestTick) closestTick.classList.add("active");
  }

  function toggleEclipseSimPlay() {
    if (state.eclipseSimPlaying) {
      stopEclipseSim();
      return;
    }
    state.eclipseSimPlaying = true;
    dom.simPlayBtn.textContent = "⏸ Pausar";
    let curVal = Number(dom.eclipseSlider.value);
    if (curVal >= 99) curVal = 0;

    state.eclipseSimTimer = setInterval(() => {
      // Más lento cerca del Anillo de Fuego para apreciarlo
      const step = curVal >= 43 && curVal <= 57 ? 0.35 : 1.1;
      curVal += step;
      if (curVal >= 100) {
        updateEclipseSimulation(100);
        stopEclipseSim();
        return;
      }
      updateEclipseSimulation(curVal);
    }, 45);
  }

  function stopEclipseSim() {
    state.eclipseSimPlaying = false;
    dom.simPlayBtn.textContent = "▶ Simular Fases";
    if (state.eclipseSimTimer) {
      clearInterval(state.eclipseSimTimer);
      state.eclipseSimTimer = null;
    }
  }

  function openEclipseModal() {
    dom.eclipseModal.classList.remove("hidden");
    updateEclipseSimulation(50);
  }

  function closeEclipseModal() {
    stopEclipseSim();
    dom.eclipseModal.classList.add("hidden");
  }

  // =========================================
  // 7. Actualización Sincronizada en Tiempo Real
  // =========================================
  function formatHours(hrs) {
    const h = Math.floor(hrs);
    const m = Math.round((hrs - h) * 60);
    return `${h}h ${String(m).padStart(2, "0")}m`;
  }

  function formatCoords(lat, lng) {
    return `${Math.abs(lat).toFixed(2)}°S · ${Math.abs(lng).toFixed(2)}°W`;
  }

  function updateVisualsForProgress(t, panMap = false) {
    state.progress = Math.min(1, Math.max(0, t));
    const current = getStateAtProgress(state.progress);

    travelerMarker.setLatLng([current.lat, current.lng]);
    const beaconEl = travelerMarker.getElement();
    if (current.mode !== lastBeaconMode || !beaconEl) {
      lastBeaconMode = current.mode;
      travelerMarker.setIcon(
        L.divIcon({
          className: "traveler-marker-host",
          html: createBeaconHtml(current.mode, current.km, current.dateLabel),
          iconSize: [44, 44],
          iconAnchor: [22, 22]
        })
      );
    } else {
      const tagNode = beaconEl.querySelector(".beacon-tag");
      if (tagNode) {
        const prefix =
          current.mode === "ferry"
            ? "BARCAZA"
            : current.mode === "trek"
            ? "QUEULAT"
            : current.dateLabel.split("·")[0].trim().toUpperCase();
        tagNode.textContent = `${prefix} · ${Math.round(current.km)} km`;
      }
    }

    const traveledCoords = [];
    for (let i = 0; i < routeSamples.length; i++) {
      if (routeSamples[i].t <= state.progress) {
        traveledCoords.push([routeSamples[i].lat, routeSamples[i].lng]);
      } else {
        break;
      }
    }
    traveledCoords.push([current.lat, current.lng]);
    progressGlowLine.setLatLngs(traveledCoords);

    // Sincronizar marcador y progreso en el mapa 3D si está inicializado
    if (travelerMarker3d && travelerEl3d) {
      travelerMarker3d.setLngLat(toLngLat([current.lat, current.lng]));
      travelerEl3d.innerHTML = createBeaconHtml(current.mode, current.km, current.dateLabel);
    }
    if (map3d && map3dLoaded && map3d.getSource("route-progress-3d")) {
      map3d.getSource("route-progress-3d").setData({
        type: "Feature",
        geometry: {
          type: "LineString",
          coordinates: traveledCoords.map(toLngLat)
        }
      });
    }

    dom.hudDate.textContent = current.dateLabel;
    dom.hudLegName.textContent = current.legTitle;
    dom.hudCoords.textContent = formatCoords(current.lat, current.lng);
    if (dom.mobileChipDate) dom.mobileChipDate.textContent = current.dateLabel;
    if (dom.mobileChipLeg) dom.mobileChipLeg.textContent = current.legTitle;

    dom.hudModeBadge.className = `mode-badge ${current.mode}`;
    dom.hudModeText.textContent =
      current.mode === "ferry"
        ? "Barcaza Fiordo"
        : current.mode === "trek"
        ? "Trekking Glaciar"
        : "Ruta Terrestre";

    dom.odoKm.textContent = Math.round(current.km);
    dom.odoTime.textContent = formatHours(current.hrs);
    dom.odoElev.textContent = `${Math.round(current.elev)} m s.n.m.`;
    dom.odoPct.textContent = `${Math.round(state.progress * 100)}%`;

    dom.playhead.style.left = `${state.progress * 100}%`;
    const clipRect = document.getElementById("progressClipRect");
    if (clipRect) {
      clipRect.setAttribute("width", (state.progress * 1000).toFixed(1));
    }

    const newMilestoneIdx = findClosestMilestoneIndex(state.progress);
    if (newMilestoneIdx !== state.activeMilestoneIdx) {
      state.activeMilestoneIdx = newMilestoneIdx;
      renderActiveMilestoneCard(newMilestoneIdx);
    }

    if (panMap && state.followCamera) {
      if (is3DActive()) {
        map3d.jumpTo({ center: toLngLat([current.lat, current.lng]) });
      } else {
        map.panTo([current.lat, current.lng], { animate: false });
      }
    }
  }

  // =========================================
  // 8. Motor de Animación
  // =========================================
  function setPlaying(playing) {
    state.isPlaying = playing;
    dom.playPauseBtn.classList.toggle("playing", playing);
    dom.playIcon.classList.toggle("hidden", playing);
    dom.pauseIcon.classList.toggle("hidden", !playing);
    dom.playBtnLabel.textContent = playing
      ? "Pausar"
      : state.progress >= 0.998
      ? "Reiniciar Viaje"
      : "Iniciar Viaje";

    if (playing) {
      // Mostrar automáticamente las tarjetas informativas dinámicas en PC al iniciar el viaje
      if (!isMobileViewport()) setSidebarMode("milestones");
      if (state.progress >= 0.998) updateVisualsForProgress(0, false);
      if (state.followCamera) {
        const cur = getStateAtProgress(state.progress);
        if (is3DActive() && map3d.getZoom() < 9.5) {
          map3d.flyTo({ center: toLngLat([cur.lat, cur.lng]), zoom: 10.2, pitch: 62, duration: 800 });
        } else if (!is3DActive() && map.getZoom() < 8) {
          map.flyTo([cur.lat, cur.lng], 9, { duration: 0.75 });
        }
      }
      state.lastFrameTime = performance.now();
      requestAnimationFrame(animationTick);
    }
  }

  function animationTick(now) {
    if (!state.isPlaying) return;
    const dtSec = Math.min(0.1, (now - (state.lastFrameTime || now)) / 1000);
    state.lastFrameTime = now;

    const baseRatePerSec = 1 / 48;
    const nextProgress = state.progress + dtSec * baseRatePerSec * state.speed;

    if (nextProgress >= 1) {
      updateVisualsForProgress(1, true);
      setPlaying(false);
      return;
    }

    updateVisualsForProgress(nextProgress, true);
    requestAnimationFrame(animationTick);
  }

  function jumpToMilestone(idx, fly = true) {
    const safeIdx = Math.max(0, Math.min(DATA.milestones.length - 1, idx));
    const m = DATA.milestones[safeIdx];
    state.activeMilestoneIdx = safeIdx;
    updateVisualsForProgress(m.t, false);
    renderActiveMilestoneCard(safeIdx);

    // Mostrar la fecha exacta del hito si es el eclipse
    if (m.mode === "eclipse") {
      dom.hudDate.textContent = "Sáb 6 Feb · 11:51";
      dom.hudLegName.textContent = "Eclipse Solar Anular · Futaleufú";
      dom.hudModeBadge.className = "mode-badge eclipse";
      dom.hudModeText.textContent = "Anillo de Fuego";
      if (dom.mobileChipDate) dom.mobileChipDate.textContent = "Sáb 6 Feb";
      if (dom.mobileChipLeg) dom.mobileChipLeg.textContent = "☀️ Eclipse Solar Anular · Futaleufú";
    }

    if (fly) {
      const targetZoom = m.mode === "eclipse" || m.mode === "trek" ? 11.2 : 10.2;
      flyToPoint(m.coords, targetZoom, 0.85);
    }
  }

  function setFollowCamera(enabled) {
    state.followCamera = enabled;
    dom.followToggleBtn.classList.toggle("active", enabled);
    if (enabled) {
      const cur = getStateAtProgress(state.progress);
      flyToPoint([cur.lat, cur.lng], 9.5, 0.65);
    }
  }

  // =========================================
  // 8b. Navegación Nativa Móvil (Mapa / Plan / Hitos / Barcazas)
  // =========================================
  function setMobileTab(tab) {
    if (!isMobileViewport()) return;
    if (tab === "guide") {
      dom.guideModal.classList.remove("hidden");
      return;
    }

    state.mobileTab = tab;
    const isMap = tab === "map";
    dom.sidebar.classList.toggle("mobile-hidden", isMap);
    if (dom.playbackDeck) dom.playbackDeck.classList.toggle("mobile-hidden", !isMap);
    if (dom.mobileLiveChip) dom.mobileLiveChip.classList.toggle("hidden", !isMap);
    if (dom.mapPoiBar) dom.mapPoiBar.classList.toggle("mobile-hidden", !isMap);

    if (tab === "plan") {
      setSidebarMode("plan");
    } else if (tab === "milestones") {
      setSidebarMode("milestones");
    } else if (tab === "pois") {
      setSidebarMode("pois");
    } else if (isMap) {
      setTimeout(() => {
        map.invalidateSize();
        if (map3d) map3d.resize();
      }, 60);
    }

    if (dom.mobileBottomNav) {
      dom.mobileBottomNav.querySelectorAll(".mobile-nav-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.mobileTab === tab);
      });
    }
  }

  function applyResponsiveLayout() {
    if (isMobileViewport()) {
      setMobileTab(state.mobileTab || "map");
    } else {
      dom.sidebar.classList.remove("mobile-hidden");
      if (dom.playbackDeck) dom.playbackDeck.classList.remove("mobile-hidden");
      if (dom.mobileLiveChip) dom.mobileLiveChip.classList.add("hidden");
      if (dom.mapPoiBar) dom.mapPoiBar.classList.remove("mobile-hidden");
      setTimeout(() => {
        map.invalidateSize();
        if (map3d) map3d.resize();
      }, 60);
    }
  }

  function switchBaseLayer(layerKey) {
    if (layerKey === state.activeLayer) return;

    if (layerKey === "terrain3d") {
      state.activeLayer = "terrain3d";
      if (dom.map3dEl) dom.map3dEl.classList.remove("hidden");
      if (dom.controls3dStack) dom.controls3dStack.classList.remove("hidden");
      if (!map3d) {
        initMap3D();
      } else {
        const c = map.getCenter();
        map3d.resize();
        map3d.flyTo({
          center: [c.lng, c.lat],
          zoom: Math.max(8.5, Math.min(13, map.getZoom() - 0.3)),
          pitch: 62,
          duration: 750
        });
      }
    } else if (baseLayers[layerKey]) {
      const was3D = state.activeLayer === "terrain3d";
      if (was3D && map3d) {
        const c3 = map3d.getCenter();
        const z3 = Math.round(map3d.getZoom() + 0.3);
        if (dom.map3dEl) dom.map3dEl.classList.add("hidden");
        if (dom.controls3dStack) dom.controls3dStack.classList.add("hidden");
        map.invalidateSize();
        map.setView([c3.lat, c3.lng], Math.max(6, Math.min(15, z3)), { animate: false });
      }
      if (activeLeafletLayer !== layerKey) {
        map.removeLayer(baseLayers[activeLeafletLayer]);
        baseLayers[layerKey].addTo(map);
        activeLeafletLayer = layerKey;
      }
      state.activeLayer = layerKey;
    }

    document.querySelectorAll(".layer-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.layer === state.activeLayer);
    });
    const labels = { topo: "Relieve", satellite: "Satélite", terrain3d: "🏔️ 3D" };
    if (dom.mobileLayerLabel) dom.mobileLayerLabel.textContent = labels[state.activeLayer] || "Relieve";
  }

  // =========================================
  // 9. Eventos e Interacciones
  // =========================================
  dom.playPauseBtn.addEventListener("click", () => setPlaying(!state.isPlaying));

  dom.prevStopBtn.addEventListener("click", () => {
    setPlaying(false);
    jumpToMilestone(state.activeMilestoneIdx - 1, true);
  });

  dom.nextStopBtn.addEventListener("click", () => {
    setPlaying(false);
    jumpToMilestone(state.activeMilestoneIdx + 1, true);
  });

  document.querySelectorAll(".speed-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.speed = Number(btn.dataset.speed);
      document.querySelectorAll(".speed-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      if (dom.mobileSpeedCycleBtn) dom.mobileSpeedCycleBtn.textContent = `${state.speed}×`;
    });
  });

  if (dom.mobileSpeedCycleBtn) {
    const speeds = [1, 2.5, 5, 0.5];
    dom.mobileSpeedCycleBtn.addEventListener("click", () => {
      const nextIdx = (speeds.indexOf(state.speed) + 1) % speeds.length;
      state.speed = speeds[nextIdx];
      dom.mobileSpeedCycleBtn.textContent = `${state.speed}×`;
      document.querySelectorAll(".speed-btn").forEach((b) => {
        b.classList.toggle("active", Number(b.dataset.speed) === state.speed);
      });
    });
  }

  document.querySelectorAll(".layer-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchBaseLayer(btn.dataset.layer));
  });

  if (dom.mobileLayerCycleBtn) {
    const layerOrder = ["topo", "satellite", "terrain3d"];
    dom.mobileLayerCycleBtn.addEventListener("click", () => {
      const nextKey = layerOrder[(layerOrder.indexOf(state.activeLayer) + 1) % layerOrder.length];
      switchBaseLayer(nextKey);
    });
  }

  if (dom.mobileBottomNav) {
    dom.mobileBottomNav.querySelectorAll(".mobile-nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => setMobileTab(btn.dataset.mobileTab));
    });
  }

  if (dom.cardViewOnMapBtn) {
    dom.cardViewOnMapBtn.addEventListener("click", () => {
      if (isMobileViewport()) setMobileTab("map");
      jumpToMilestone(state.activeMilestoneIdx, true);
    });
  }

  if (dom.mobileLiveChip) {
    dom.mobileLiveChip.addEventListener("click", () => {
      if (isMobileViewport()) setMobileTab("milestones");
    });
  }

  window.addEventListener("resize", applyResponsiveLayout);

  dom.toggleSidebarBtn.addEventListener("click", () => {
    const collapsed = dom.sidebar.classList.toggle("collapsed");
    if (dom.mapPoiBar) dom.mapPoiBar.classList.toggle("sidebar-collapsed", collapsed);
  });

  dom.fitAllBtn.addEventListener("click", () => {
    setPlaying(false);
    fitFullRoute();
  });

  dom.followToggleBtn.addEventListener("click", () => {
    setFollowCamera(!state.followCamera);
  });

  document.getElementById("zoomInBtn").addEventListener("click", () => {
    if (is3DActive()) map3d.zoomIn({ duration: 300 });
    else map.zoomIn();
  });
  document.getElementById("zoomOutBtn").addEventListener("click", () => {
    if (is3DActive()) map3d.zoomOut({ duration: 300 });
    else map.zoomOut();
  });
  if (dom.rotate3dBtn) {
    dom.rotate3dBtn.addEventListener("click", () => {
      if (is3DActive()) {
        map3d.easeTo({ bearing: map3d.getBearing() + 45, duration: 550 });
      }
    });
  }
  if (dom.pitch3dBtn) {
    dom.pitch3dBtn.addEventListener("click", () => {
      if (!is3DActive()) return;
      const curPitch = map3d.getPitch();
      const nextPitch = curPitch > 30 ? 0 : 62;
      map3d.easeTo({ pitch: nextPitch, duration: 550 });
      dom.pitch3dBtn.textContent = `${nextPitch}°`;
    });
  }

  // Scrubber altimétrico
  function progressFromClientX(clientX) {
    const rect = dom.scrubber.getBoundingClientRect();
    return Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
  }

  dom.scrubber.addEventListener("pointerdown", (e) => {
    state.isDraggingScrubber = true;
    dom.scrubber.setPointerCapture(e.pointerId);
    setPlaying(false);
    updateVisualsForProgress(progressFromClientX(e.clientX), true);
  });

  dom.scrubber.addEventListener("pointermove", (e) => {
    const t = progressFromClientX(e.clientX);
    const info = getStateAtProgress(t);
    dom.scrubberTooltip.classList.remove("hidden");
    dom.scrubberTooltip.style.left = `${t * 100}%`;
    dom.scrubberTooltip.textContent = `${info.dateLabel} · ${Math.round(info.km)} km tierra · ${
      info.mode === "ferry" ? "⚓ Barcaza (0 km bencina)" : `${Math.round(info.elev)}m`
    }`;
    if (state.isDraggingScrubber) {
      updateVisualsForProgress(t, true);
    }
  });

  dom.scrubber.addEventListener("pointerup", (e) => {
    if (state.isDraggingScrubber) {
      state.isDraggingScrubber = false;
      dom.scrubber.releasePointerCapture(e.pointerId);
    }
  });

  dom.scrubber.addEventListener("pointerleave", () => {
    if (!state.isDraggingScrubber) dom.scrubberTooltip.classList.add("hidden");
  });

  // Modales (Eclipse + Guía/Itinerario)
  dom.openEclipseBtn.addEventListener("click", openEclipseModal);
  dom.cardEclipseCta.addEventListener("click", openEclipseModal);
  dom.closeEclipseBtn.addEventListener("click", closeEclipseModal);
  dom.eclipseModal.addEventListener("click", (e) => {
    if (e.target === dom.eclipseModal) closeEclipseModal();
  });

  dom.eclipseSlider.addEventListener("input", (e) => {
    stopEclipseSim();
    updateEclipseSimulation(e.target.value);
  });
  dom.simPlayBtn.addEventListener("click", toggleEclipseSimPlay);
  document.querySelectorAll(".phase-tick").forEach((tick) => {
    tick.addEventListener("click", () => {
      stopEclipseSim();
      updateEclipseSimulation(tick.dataset.val);
    });
  });

  if (dom.toggleAllDaysBtn) {
    dom.toggleAllDaysBtn.addEventListener("click", () => {
      const cards = Array.from(dom.dailyPlanContainer.querySelectorAll(".plan-day-card"));
      const anyExpanded = cards.some((c) => !c.classList.contains("collapsed"));
      cards.forEach((c) => c.classList.toggle("collapsed", anyExpanded));
      dom.toggleAllDaysBtn.textContent = anyExpanded ? "Expandir" : "Contraer";
    });
  }

  dom.viewPlanBtn.addEventListener("click", () => setSidebarMode("plan"));
  dom.viewMilestonesBtn.addEventListener("click", () => setSidebarMode("milestones"));
  if (dom.viewPoisBtn) dom.viewPoisBtn.addEventListener("click", () => setSidebarMode("pois"));
  if (dom.kmlInput) {
    dom.kmlInput.addEventListener("input", (e) => {
      state.kml = Number(e.target.value) || 11;
      updateFuelEstimator();
    });
  }
  dom.expandFullPlanBtn.addEventListener("click", () => dom.guideModal.classList.remove("hidden"));
  dom.printPlanBtn.addEventListener("click", () => window.print());

  dom.openGuideBtn.addEventListener("click", () => dom.guideModal.classList.remove("hidden"));
  dom.closeGuideBtn.addEventListener("click", () => dom.guideModal.classList.add("hidden"));
  dom.guideModal.addEventListener("click", (e) => {
    if (e.target === dom.guideModal) dom.guideModal.classList.add("hidden");
  });

  // Atajos de teclado
  window.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    if (e.code === "Escape") {
      closeEclipseModal();
      dom.guideModal.classList.add("hidden");
      return;
    }
    if (e.code === "Space") {
      e.preventDefault();
      setPlaying(!state.isPlaying);
    } else if (e.code === "ArrowRight") {
      setPlaying(false);
      jumpToMilestone(state.activeMilestoneIdx + 1, true);
    } else if (e.code === "ArrowLeft") {
      setPlaying(false);
      jumpToMilestone(state.activeMilestoneIdx - 1, true);
    }
  });

  // =========================================
  // 10. Arranque Inicial
  // =========================================
  renderDayTabs();
  renderElevationProfileSvg();
  renderMilestoneList();
  renderDailyPlanner();
  initPoiMapLayers();
  renderMapPoiBar();
  renderPoiFilterChips();
  updateFuelEstimator();
  renderActiveMilestoneCard(0);
  renderModalsContent();
  updateVisualsForProgress(0, false);
  applyResponsiveLayout();

  setTimeout(() => fitFullRoute(), 150);
})();
