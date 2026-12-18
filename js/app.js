/**
 * GEOPORTAL MÁRIO CAMPOS - CADASTRO TÉCNICO IMOBILIÁRIO 2023
 * Motor WebGIS Interativo em JavaScript (Leaflet + Proj4js + Chart.js)
 */

// Definição do sistema de coordenadas UTM SIRGAS 2000 Zona 23S (EPSG:31983)
proj4.defs("EPSG:31983", "+proj=utm +zone=23 +south +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs");

// Paleta de 33 cores exclusivas e de alto contraste espacial para os 33 Bairros
const BairroCores = {
  "01_JARDIM_PRIMAVERA": "#7c3aed",             // Violeta Intenso
  "02_CENTRO": "#c026d3",                       // Fúcsia Magenta
  "03_SAO_TARCISIO": "#15803d",                 // Verde Floresta
  "04_VILA_TANIA": "#65a30d",                   // Verde Limão
  "05_VILA_MARIO_CAMPOS": "#0284c7",            // Azul Celeste
  "06_VILA_PRIMAVERA": "#be185d",               // Rosa Framboesa
  "07_VILA_ENY": "#2563eb",                     // Azul Real
  "08_VILA_LOURDES": "#e11d48",                 // Vermelho Carmesim
  "09_VILA_ONDINA": "#14532d",                  // Verde Pinheiro Escuro
  "10_RETA_DO_JACARE": "#581c87",               // Roxo Berinjela
  "11_CAMPO_VERDE": "#ca8a04",                  // Amarelo Mostarda
  "12_CHACARAS_MARIA_ANTONIETA": "#a21caf",     // Orquídea Fúcsia
  "13_ANEXO_MARIA_ANTONIETA": "#164e63",        // Petróleo Escuro
  "14_RESIDENCIAL_MARIA_ANTONIETA": "#0f766e",   // Verde Teal Escuro
  "15_SERRA_DOS_BANDEIRANTES": "#831843",       // Vinho Bordô
  "16_SAO_RAFAEL": "#9f1239",                   // Vinho Rubi
  "17_BOM_JARDIM": "#4d7c0f",                   // Verde Oliva
  "18_BELA VISTA": "#d97706",                   // Laranja Âmbar
  "19_CHACARAS_BOM_JARDIM": "#0369a1",          // Azul Cerúleo
  "20_CHACARAS_JOAQUINA_MARIA": "#ea580c",      // Laranja Fogo
  "21_DAS_PALMEIRAS": "#1d4ed8",                // Azul Cobalto
  "22_TANGARA": "#059669",                      // Verde Jade
  "23_CHACARAS_RECANTO_DO_BOM_JARDIM": "#dc2626", // Vermelho Carmim Vivo
  "24_ESTANCIAS_SERRA_VERDE": "#9333ea",        // Púrpura Brilhante
  "25_AREAS_DO_PARAOPEBA": "#16a34a",           // Verde Esmeralda
  "26_CHACARAS_RECANTO_DO_FUNIL": "#0d9488",    // Azul Petróleo Claro
  "27_VILA_DAS_AMOREIRAS": "#4f46e5",           // Índigo Real
  "28_FECHO_DO_FUNIL": "#b45309",               // Castanho Cobre
  "29_CAMPO_BELO": "#0891b2",                   // Ciano Oceano
  "30_BAMBUI": "#854d0e",                       // Bronze Ocre
  "31_BALNEARIO_ESTANCIAS_DO_BOM_JARDIM": "#6d28d9", // Violeta Iris
  "32_VILLA_DA_SERRA": "#78350f",               // Marrom Terra
  "33_GARCIAS": "#312e81"                       // Azul Meia-Noite
};

function getBairroColor(key) {
  if (!key) return '#3b82f6';
  if (BairroCores[key]) return BairroCores[key];

  // Busca aproximada por pasta ou código
  for (const [folder, color] of Object.entries(BairroCores)) {
    if (key.includes(folder) || folder.includes(key) || (key.length >= 2 && folder.startsWith(key.slice(0, 2)))) {
      return color;
    }
  }

  // Fallback determinístico por string
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = key.charCodeAt(i) + ((hash << 5) - hash);
  const hue = Math.abs(hash % 360);
  return `hsl(${hue}, 75%, 45%)`;
}

// Dicionário de Rótulos Amigáveis para TODOS os Atributos
const FieldLabels = {
  'insc_imob': 'Inscrição Imobiliária',
  'nome_bairro': 'Bairro',
  'bairro_pasta': 'Pasta / Código do Bairro',
  'bairro_cod': 'Código do Bairro',
  'distrito': 'Distrito',
  'quadra': 'Quadra',
  'lote': 'Lote',
  'unidade': 'Unidade',
  'area_m2': 'Área do Terreno (m²)',
  'zoneamento': 'Zoneamento Urbano',
  'titular': 'Titular / Proprietário',
  'matricula': 'Matrícula Cartorial',
  'numero_predial': 'Número Predial / Nº',
  'situacao': 'Situação do Imóvel',
  'tipo': 'Tipo de Feição',
  'categoria': 'Categoria',
  'projeto': 'Projeto / Denominação',
  'descricao': 'Descrição',
  'municipio': 'Município',
  'uf': 'UF',
  'cd_mun': 'Código IBGE do Município',
  'nm_mun': 'Nome do Município',
  'sigla_uf': 'Sigla do Estado',
  'area_km2': 'Área Territorial (km²)',
  'total_lotes': 'Total de Lotes Cadastrados',
  'total_edificacoes': 'Total de Edificações Mapeadas',
  'total_quadras': 'Total de Quadras Cadastradas',
  'area_cadastrada_m2': 'Área Total Cadastrada (m²)',
  'id': 'Identificador (ID)',
  'id_edificacao': 'Identificador da Edificação',
  'perimetro_m': 'Perímetro da Projeção (m)',
  'confianca_deteccao': 'Confiabilidade da Detecção',
  'metodo': 'Método de Levantamento',
  'fid': 'Feature ID (FID)',
  'Name': 'Nome do Recurso',
  'Distancia': 'Extensão / Distância (m)'
};

const AppState = {
  map: null,
  layers: {},
  layerGroups: {},
  activeBasemap: 'carto',
  selectedBairro: null,
  cadastralLabels: {
    active: true,
    quadrasGroup: null,
    lotesGroup: null
  },
  printState: {
    map: null,
    basemapLayer: null,
    basemapType: 'carto',
    currentFeat: null
  },
  metadata: null,
  data: {
    limite: null,
    bairros: null,
    lotes: null,
    edificacoes_projetadas: null,
    quadras: null,
    vias: null,
    hidrografia: null
  },
  highlightLayer: null,
  measureState: {
    active: false,
    type: null,
    points: [],
    markers: [],
    line: null,
    polygon: null
  },
  tablePage: 1,
  tablePageSize: 50,
  filteredLotes: [],
  streetView: {
    active: false,
    marker: null
  },
  swipeState: {
    active: false,
    leftYear: '2014',
    rightYear: '2026_google',
    leftLayer: null,
    rightLayer: null,
    positionRatio: 0.5,
    overlayCadastre: true
  }
};

document.addEventListener('DOMContentLoaded', () => {
  initMap();
  initBasemaps();
  initSwipeTool();
  initUIControls();
  initCoordinateTracker();
  initCadastralLabels();
  loadAllData();
});

/* ==========================================================
   1. INICIALIZAÇÃO DO MAPA
   ========================================================== */
function initMap() {
  AppState.map = L.map('map', {
    center: [-20.0737, -44.1693],
    zoom: 14,
    minZoom: 11,
    maxZoom: 22,
    preferCanvas: true,
    zoomControl: false
  });

  L.control.zoom({ position: 'bottomright' }).addTo(AppState.map);
  L.control.scale({ imperial: false, metric: true, position: 'bottomleft' }).addTo(AppState.map);

  AppState.highlightLayer = L.geoJSON(null, {
    style: {
      color: '#facc15',
      weight: 4,
      fillColor: '#ffffff',
      fillOpacity: 0.6
    }
  }).addTo(AppState.map);

  // Evento de clique para Street View ativo em qualquer ponto do mapa
  AppState.map.on('click', (e) => {
    if (AppState.streetView && AppState.streetView.active) {
      openStreetView(e.latlng.lat, e.latlng.lng);
    }
  });

  // Fechar Street View ou Medição ao pressionar tecla ESC
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const modal = document.getElementById('streetview-modal');
      if (modal && modal.classList.contains('active')) {
        closeStreetView();
      }
      if (AppState.measureState && AppState.measureState.active && window.resetMeasure) {
        window.resetMeasure();
      }
      if (AppState.swipeState && AppState.swipeState.active && window.toggleSwipeTool) {
        window.toggleSwipeTool(false);
      }
    }
  });
}

/* ==========================================================
   2. MAPAS DE FUNDO (BASEMAPS)
   ========================================================== */
function initBasemaps() {
  const basemaps = {
    carto: L.tileLayer('https://mt{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
      maxNativeZoom: 20,
      maxZoom: 22,
      subdomains: '0123',
      attribution: '&copy; Google Maps'
    }),

    google: L.tileLayer('https://mt{s}.google.com/vt/lyrs=y&x={x}&y={y}&z={z}', {
      maxNativeZoom: 20,
      maxZoom: 22,
      subdomains: '0123',
      attribution: '&copy; Google'
    }),

    satellite: L.layerGroup([
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        maxNativeZoom: 19,
        maxZoom: 22,
        attribution: 'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics'
      }),
      L.tileLayer('https://{s}.basemaps.cartocdn.com/light_only_labels/{z}/{x}/{y}{r}.png', {
        maxNativeZoom: 19,
        maxZoom: 22,
        subdomains: 'abcd',
        opacity: 0.85
      })
    ]),
    
    osm: L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxNativeZoom: 19,
      maxZoom: 22,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    })
  };

  AppState.basemaps = basemaps;
  basemaps[AppState.activeBasemap].addTo(AppState.map);

  document.querySelectorAll('.basemap-option').forEach(el => {
    el.addEventListener('click', () => {
      const type = el.getAttribute('data-base');
      if (type === AppState.activeBasemap) return;

      document.querySelectorAll('.basemap-option').forEach(b => b.classList.remove('active'));
      el.classList.add('active');

      if (AppState.swipeState && AppState.swipeState.active) {
        window.toggleSwipeTool(false);
      }

      AppState.map.removeLayer(basemaps[AppState.activeBasemap]);
      basemaps[type].addTo(AppState.map);
      AppState.activeBasemap = type;
      
      Object.values(AppState.layers).forEach(layer => {
        if (AppState.map.hasLayer(layer)) {
          layer.bringToFront();
        }
      });
    });
  });
}

/* ==========================================================
   2.1. FERRAMENTA DE COMPARAÇÃO TEMPORAL: CORTINA DESLIZANTE (SWIPE)
   ========================================================== */
const TemporalSatellites = {
  // Bases Google Earth
  'google_sat': {
    name: 'Google Earth Satélite HD (Atual)',
    badge: 'Google Earth Satélite HD',
    url: 'https://mt{s}.google.com/vt/lyrs=s&x={x}&y={y}&z={z}',
    subdomains: '0123',
    maxNativeZoom: 20,
    maxZoom: 22,
    attribution: '&copy; Google Earth / Maxar'
  },
  'google_hybrid': {
    name: 'Google Earth Híbrido (Satélite + Vias)',
    badge: 'Google Earth Híbrido',
    url: 'https://mt{s}.google.com/vt/lyrs=y&x={x}&y={y}&z={z}',
    subdomains: '0123',
    maxNativeZoom: 20,
    maxZoom: 22,
    attribution: '&copy; Google Earth / Maxar'
  },
  'google_terrain': {
    name: 'Google Earth Relevo / Terreno',
    badge: 'Google Earth Relevo',
    url: 'https://mt{s}.google.com/vt/lyrs=p&x={x}&y={y}&z={z}',
    subdomains: '0123',
    maxNativeZoom: 18,
    maxZoom: 22,
    attribution: '&copy; Google Earth'
  },
  // Série Histórica Multitemporal (Satélites DigitalGlobe / Maxar - mesmo fornecedor do Google Earth)
  '2014': {
    name: '2014 (Histórico DigitalGlobe)',
    badge: '2014 (DigitalGlobe)',
    url: 'https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/5844/{z}/{y}/{x}',
    maxNativeZoom: 19,
    maxZoom: 22,
    attribution: 'Esri Wayback 2014 &copy; DigitalGlobe / Maxar'
  },
  '2016': {
    name: '2016 (Histórico DigitalGlobe)',
    badge: '2016 (DigitalGlobe)',
    url: 'https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/18966/{z}/{y}/{x}',
    maxNativeZoom: 19,
    maxZoom: 22,
    attribution: 'Esri Wayback 2016 &copy; DigitalGlobe / Maxar'
  },
  '2018': {
    name: '2018 (Histórico DigitalGlobe)',
    badge: '2018 (DigitalGlobe)',
    url: 'https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/23448/{z}/{y}/{x}',
    maxNativeZoom: 19,
    maxZoom: 22,
    attribution: 'Esri Wayback 2018 &copy; DigitalGlobe / Maxar'
  },
  '2020': {
    name: '2020 (Histórico Maxar)',
    badge: '2020 (Maxar)',
    url: 'https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/29260/{z}/{y}/{x}',
    maxNativeZoom: 19,
    maxZoom: 22,
    attribution: 'Esri Wayback 2020 &copy; Maxar'
  },
  '2022': {
    name: '2022 (Histórico Maxar)',
    badge: '2022 (Maxar)',
    url: 'https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/{z}/{y}/{x}',
    maxNativeZoom: 19,
    maxZoom: 22,
    attribution: 'Esri Wayback 2022 &copy; Maxar'
  },
  '2024': {
    name: '2024 (Recente Maxar)',
    badge: '2024 (Maxar)',
    url: 'https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/16453/{z}/{y}/{x}',
    maxNativeZoom: 19,
    maxZoom: 22,
    attribution: 'Esri Wayback 2024 &copy; Maxar'
  },
  '2026_esri': {
    name: 'Esri World Imagery (Atual)',
    badge: 'Esri World Imagery',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    maxNativeZoom: 19,
    maxZoom: 22,
    attribution: 'Tiles &copy; Esri / Maxar'
  },
  // Alias de compatibilidade
  '2026_google': {
    name: 'Google Earth Satélite HD (Atual)',
    badge: 'Google Earth Satélite HD',
    url: 'https://mt{s}.google.com/vt/lyrs=s&x={x}&y={y}&z={z}',
    subdomains: '0123',
    maxNativeZoom: 20,
    maxZoom: 22,
    attribution: '&copy; Google Earth / Maxar'
  }
};

function initSwipeTool() {
  const map = AppState.map;
  if (!map) return;

  // Cria panes específicos para o lado esquerdo e direito caso não existam
  if (!map.getPane('swipe-left-pane')) {
    map.createPane('swipe-left-pane');
    map.getPane('swipe-left-pane').style.zIndex = '205';
  }
  if (!map.getPane('swipe-right-pane')) {
    map.createPane('swipe-right-pane');
    map.getPane('swipe-right-pane').style.zIndex = '206';
  }

  const divider = document.getElementById('swipe-divider');
  const handle = document.getElementById('swipe-handle');
  const selectLeft = document.getElementById('swipe-select-left');
  const selectRight = document.getElementById('swipe-select-right');
  const badgeLeft = document.getElementById('swipe-badge-left-text');
  const badgeRight = document.getElementById('swipe-badge-right-text');
  const toggleCadastre = document.getElementById('swipe-toggle-cadastre');

  function updateClip() {
    if (!AppState.swipeState || !AppState.swipeState.active) return;
    const mapSize = map.getSize();
    if (!mapSize || mapSize.x === 0) return;

    const x = Math.round(mapSize.x * AppState.swipeState.positionRatio);

    if (divider) {
      divider.style.left = `${x}px`;
    }

    const nw = map.containerPointToLayerPoint([0, 0]);
    const se = map.containerPointToLayerPoint(mapSize);
    const clipPt = map.containerPointToLayerPoint([x, 0]);

    const leftPane = map.getPane('swipe-left-pane');
    const rightPane = map.getPane('swipe-right-pane');

    if (leftPane) {
      leftPane.style.clip = `rect(${nw.y}px, ${clipPt.x}px, ${se.y}px, ${nw.x}px)`;
      leftPane.style.clipPath = `polygon(${nw.x}px ${nw.y}px, ${clipPt.x}px ${nw.y}px, ${clipPt.x}px ${se.y}px, ${nw.x}px ${se.y}px)`;
    }

    if (rightPane) {
      rightPane.style.clip = `rect(${nw.y}px, ${se.x}px, ${se.y}px, ${clipPt.x}px)`;
      rightPane.style.clipPath = `polygon(${clipPt.x}px ${nw.y}px, ${se.x}px ${nw.y}px, ${se.x}px ${se.y}px, ${clipPt.x}px ${se.y}px)`;
    }
  }

  window.updateSwipeClip = updateClip;

  map.on('move zoom resize', updateClip);

  // Arraste do divisor (mouse e touch)
  let isDragging = false;

  function onDragStart(e) {
    if (!AppState.swipeState || !AppState.swipeState.active) return;
    isDragging = true;
    document.body.classList.add('swipe-dragging');
    L.DomEvent.stopPropagation(e);
    if (e.preventDefault) e.preventDefault();
  }

  function onDragMove(e) {
    if (!isDragging || !AppState.swipeState || !AppState.swipeState.active) return;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const mapRect = map.getContainer().getBoundingClientRect();
    let x = clientX - mapRect.left;
    if (x < 20) x = 20;
    if (x > mapRect.width - 20) x = mapRect.width - 20;
    AppState.swipeState.positionRatio = x / mapRect.width;
    updateClip();
  }

  function onDragEnd() {
    if (isDragging) {
      isDragging = false;
      document.body.classList.remove('swipe-dragging');
    }
  }

  if (handle) {
    handle.addEventListener('mousedown', onDragStart);
    handle.addEventListener('touchstart', onDragStart, { passive: false });
  }
  window.addEventListener('mousemove', onDragMove);
  window.addEventListener('touchmove', onDragMove, { passive: false });
  window.addEventListener('mouseup', onDragEnd);
  window.addEventListener('touchend', onDragEnd);

  // Troca de camadas nos dropdowns
  function loadLeftLayer(yearKey) {
    if (AppState.swipeState.leftLayer) {
      map.removeLayer(AppState.swipeState.leftLayer);
      AppState.swipeState.leftLayer = null;
    }
    const info = TemporalSatellites[yearKey] || TemporalSatellites['2014'];
    const opts = {
      pane: 'swipe-left-pane',
      maxNativeZoom: info.maxNativeZoom || 19,
      maxZoom: 22,
      attribution: info.attribution || ''
    };
    if (info.subdomains) opts.subdomains = info.subdomains;
    AppState.swipeState.leftLayer = L.tileLayer(info.url, opts).addTo(map);
    AppState.swipeState.leftYear = yearKey;
    if (badgeLeft) badgeLeft.textContent = info.badge || info.name;
    updateClip();
  }

  function loadRightLayer(yearKey) {
    if (AppState.swipeState.rightLayer) {
      map.removeLayer(AppState.swipeState.rightLayer);
      AppState.swipeState.rightLayer = null;
    }
    const info = TemporalSatellites[yearKey] || TemporalSatellites['google_sat'] || TemporalSatellites['2026_google'];
    const opts = {
      pane: 'swipe-right-pane',
      maxNativeZoom: info.maxNativeZoom || 20,
      maxZoom: 22,
      attribution: info.attribution || ''
    };
    if (info.subdomains) opts.subdomains = info.subdomains;
    AppState.swipeState.rightLayer = L.tileLayer(info.url, opts).addTo(map);
    AppState.swipeState.rightYear = yearKey;
    if (badgeRight) badgeRight.textContent = info.badge || info.name;
    updateClip();
  }

  if (selectLeft) {
    selectLeft.addEventListener('change', (e) => loadLeftLayer(e.target.value));
  }
  if (selectRight) {
    selectRight.addEventListener('change', (e) => loadRightLayer(e.target.value));
  }

  if (toggleCadastre) {
    toggleCadastre.addEventListener('change', (e) => {
      const show = e.target.checked;
      AppState.swipeState.overlayCadastre = show;
      if (AppState.layers['lotes']) {
        if (show) {
          if (!map.hasLayer(AppState.layers['lotes'])) {
            AppState.layers['lotes'].addTo(map);
          }
        } else {
          if (map.hasLayer(AppState.layers['lotes'])) {
            map.removeLayer(AppState.layers['lotes']);
          }
        }
      }
    });
  }

  window.toggleSwipeTool = function(activate) {
    const shouldActive = (activate !== undefined) ? activate : !AppState.swipeState.active;

    if (shouldActive) {
      // Fecha medição e street view caso ativos
      if (AppState.measureState && AppState.measureState.active && window.resetMeasure) {
        window.resetMeasure();
      }
      if (AppState.streetView && AppState.streetView.active && window.closeStreetView) {
        window.closeStreetView();
      }

      AppState.swipeState.active = true;
      document.body.classList.add('swipe-active');

      const btn = document.getElementById('tool-swipe-compare');
      if (btn) btn.classList.add('active');

      // Remove temporariamente o basemap padrão
      if (AppState.basemaps && AppState.basemaps[AppState.activeBasemap]) {
        map.removeLayer(AppState.basemaps[AppState.activeBasemap]);
      }

      AppState.swipeState.positionRatio = 0.5;

      loadLeftLayer(selectLeft ? selectLeft.value : '2014');
      loadRightLayer(selectRight ? selectRight.value : 'google_sat');

      setTimeout(() => {
        updateClip();
      }, 50);
    } else {
      AppState.swipeState.active = false;
      document.body.classList.remove('swipe-active');
      document.body.classList.remove('swipe-dragging');

      const btn = document.getElementById('tool-swipe-compare');
      if (btn) btn.classList.remove('active');

      if (AppState.swipeState.leftLayer) {
        map.removeLayer(AppState.swipeState.leftLayer);
        AppState.swipeState.leftLayer = null;
      }
      if (AppState.swipeState.rightLayer) {
        map.removeLayer(AppState.swipeState.rightLayer);
        AppState.swipeState.rightLayer = null;
      }

      const leftPane = map.getPane('swipe-left-pane');
      const rightPane = map.getPane('swipe-right-pane');
      if (leftPane) {
        leftPane.style.clip = '';
        leftPane.style.clipPath = '';
      }
      if (rightPane) {
        rightPane.style.clip = '';
        rightPane.style.clipPath = '';
      }

      // Restaura basemap padrão mais recente
      if (AppState.basemaps && AppState.basemaps[AppState.activeBasemap]) {
        AppState.basemaps[AppState.activeBasemap].addTo(map);
      }

      // Garante que a camada de lotes seja restaurada caso o usuário a tivesse desligado durante a comparação
      if (AppState.layers['lotes'] && !map.hasLayer(AppState.layers['lotes'])) {
        AppState.layers['lotes'].addTo(map);
      }
    }
  };
}

// Ações externas de navegação no Google Earth 3D e Google Earth Timelapse
window.openCurrentInGoogleEarth = function() {
  const center = AppState.map.getCenter();
  const zoom = AppState.map.getZoom();
  const altitude = Math.round(591657550 / Math.pow(2, zoom));
  const earthUrl = `https://earth.google.com/web/@${center.lat.toFixed(5)},${center.lng.toFixed(5)},760a,${altitude}d,35y,0h,0t,0r`;
  window.open(earthUrl, '_blank');
};

window.openCurrentInGoogleTimelapse = function() {
  const center = AppState.map.getCenter();
  const timelapseUrl = `https://earthengine.google.com/timelapse#v=${center.lat.toFixed(5)},${center.lng.toFixed(5)},13,latLng&t=3.5`;
  window.open(timelapseUrl, '_blank');
};

/* ==========================================================
   2.5 RÓTULOS CADASTRAIS E CENTRÓIDES (LOTES & QUADRAS)
   ========================================================== */
function getGeometryBBoxCenter(geom) {
  if (!geom || !geom.coordinates) return null;
  let minLat = Infinity, maxLat = -Infinity;
  let minLng = Infinity, maxLng = -Infinity;
  let hasPoints = false;

  function traverse(coords) {
    if (!Array.isArray(coords) || coords.length === 0) return;
    if (typeof coords[0] === 'number' && typeof coords[1] === 'number') {
      const lng = coords[0];
      const lat = coords[1];
      if (lat < minLat) minLat = lat;
      if (lat > maxLat) maxLat = lat;
      if (lng < minLng) minLng = lng;
      if (lng > maxLng) maxLng = lng;
      hasPoints = true;
    } else {
      for (let i = 0; i < coords.length; i++) {
        traverse(coords[i]);
      }
    }
  }

  traverse(geom.coordinates);
  if (!hasPoints) return null;
  return L.latLng((minLat + maxLat) / 2, (minLng + maxLng) / 2);
}

function precomputeFeatureCenters() {
  if (AppState.data.quadras && AppState.data.quadras.features) {
    AppState.data.quadras.features.forEach(f => {
      f._center = getGeometryBBoxCenter(f.geometry);
    });
  }
  if (AppState.data.lotes && AppState.data.lotes.features) {
    AppState.data.lotes.features.forEach(f => {
      f._center = getGeometryBBoxCenter(f.geometry);
    });
  }
}

let cadastralDebounceTimer = null;
function scheduleCadastralUpdate() {
  if (!AppState.cadastralLabels || !AppState.cadastralLabels.active) return;
  if (cadastralDebounceTimer) clearTimeout(cadastralDebounceTimer);
  cadastralDebounceTimer = setTimeout(() => {
    updateCadastralLabels();
  }, 100);
}

function updateQuadraCentroids() {
  if (!AppState.cadastralLabels || !AppState.cadastralLabels.active) return;
  const group = AppState.cadastralLabels.quadrasGroup;
  if (!group) return;
  group.clearLayers();

  if (!AppState.data.quadras || !AppState.data.quadras.features) return;

  const currentZoom = AppState.map.getZoom();
  // Quando nenhum bairro está selecionado e o zoom é amplo (< 14), oculta para evitar sobreposição
  if (!AppState.selectedBairro && currentZoom < 14) {
    return;
  }

  const mapBounds = AppState.map.getBounds();
  const features = AppState.data.quadras.features;

  for (let i = 0; i < features.length; i++) {
    const feat = features[i];
    const p = feat.properties || {};

    if (AppState.selectedBairro) {
      if (p.pasta && p.pasta !== AppState.selectedBairro && p.bairro !== AppState.selectedBairro) {
        continue;
      }
    }

    const rawQ = p.QUADRA || p.quadra;
    if (!rawQ) continue;
    const cleanQ = String(rawQ).trim().replace(/^0+/, '') || String(rawQ).trim();

    const center = feat._center || getGeometryBBoxCenter(feat.geometry);
    if (!center) continue;

    if (!mapBounds.pad(0.15).contains(center)) continue;

    const isWide = cleanQ.length > 2;

    const marker = L.marker(center, {
      interactive: false,
      keyboard: false,
      icon: L.divIcon({
        className: 'cadastral-div-icon',
        html: `<div class="quadra-centroid-circle${isWide ? ' wide' : ''}">${cleanQ}</div>`,
        iconSize: [0, 0],
        iconAnchor: [0, 0]
      })
    });
    group.addLayer(marker);
  }
}

function updateLotLabels() {
  if (!AppState.cadastralLabels || !AppState.cadastralLabels.active) return;
  const group = AppState.cadastralLabels.lotesGroup;
  if (!group) return;
  group.clearLayers();

  const currentZoom = AppState.map.getZoom();
  // Rótulos numéricos dos lotes visíveis a partir do zoom 17 para excelente legibilidade e fluidez
  if (currentZoom < 17) {
    return;
  }

  if (!AppState.data.lotes || !AppState.data.lotes.features) return;

  const mapBounds = AppState.map.getBounds();
  const features = AppState.data.lotes.features;
  let count = 0;
  const maxLabels = 1500;

  for (let i = 0; i < features.length; i++) {
    const feat = features[i];
    const p = feat.properties || {};

    if (AppState.selectedBairro) {
      if (p.bairro_pasta !== AppState.selectedBairro && p.nome_bairro !== AppState.selectedBairro) {
        continue;
      }
    }

    const rawL = p.lote;
    if (!rawL) continue;
    const cleanL = String(rawL).trim().replace(/^0+/, '') || String(rawL).trim();

    const center = feat._center || getGeometryBBoxCenter(feat.geometry);
    if (!center) continue;

    if (!mapBounds.pad(0.05).contains(center)) continue;

    const marker = L.marker(center, {
      interactive: false,
      keyboard: false,
      icon: L.divIcon({
        className: 'cadastral-div-icon',
        html: `<div class="lot-number-label">${cleanL}</div>`,
        iconSize: [0, 0],
        iconAnchor: [0, 0]
      })
    });
    group.addLayer(marker);
    count++;
    if (count >= maxLabels) break;
  }
}

function updateCadastralLabels() {
  updateQuadraCentroids();
  updateLotLabels();
}
window.updateCadastralLabels = updateCadastralLabels;

function initCadastralLabels() {
  AppState.cadastralLabels.quadrasGroup = L.layerGroup();
  AppState.cadastralLabels.lotesGroup = L.layerGroup();

  const toggle = document.getElementById('toggle-cadastral-labels');
  const badge = document.getElementById('badge-labels');

  // Inicializa a camada de numeração como ativa por padrão ao iniciar o sistema
  AppState.cadastralLabels.active = true;
  AppState.map.addLayer(AppState.cadastralLabels.quadrasGroup);
  AppState.map.addLayer(AppState.cadastralLabels.lotesGroup);

  if (toggle) toggle.checked = true;
  if (badge) {
    badge.textContent = 'Ativo';
    badge.style.background = '#dcfce7';
    badge.style.color = '#15803d';
  }

  if (toggle) {
    toggle.addEventListener('change', () => {
      const active = toggle.checked;
      AppState.cadastralLabels.active = active;

      if (badge) {
        badge.textContent = active ? 'Ativo' : 'Desativado';
        badge.style.background = active ? '#dcfce7' : '#f1f5f9';
        badge.style.color = active ? '#15803d' : '#64748b';
      }

      if (active) {
        if (!AppState.map.hasLayer(AppState.cadastralLabels.quadrasGroup)) {
          AppState.map.addLayer(AppState.cadastralLabels.quadrasGroup);
        }
        if (!AppState.map.hasLayer(AppState.cadastralLabels.lotesGroup)) {
          AppState.map.addLayer(AppState.cadastralLabels.lotesGroup);
        }
        updateCadastralLabels();
      } else {
        AppState.map.removeLayer(AppState.cadastralLabels.quadrasGroup);
        AppState.map.removeLayer(AppState.cadastralLabels.lotesGroup);
        AppState.cadastralLabels.quadrasGroup.clearLayers();
        AppState.cadastralLabels.lotesGroup.clearLayers();
      }
    });
  }

  AppState.map.on('moveend', scheduleCadastralUpdate);
  AppState.map.on('zoomend', scheduleCadastralUpdate);
}

/* ==========================================================
   3. CARREGAMENTO DOS DADOS GEOESPACIAIS
   ========================================================== */
async function loadAllData() {
  const loadingIndicator = document.getElementById('loading-indicator');
  if (loadingIndicator) loadingIndicator.style.display = 'flex';

  try {
    const metaRes = await fetch('data/metadados.json');
    AppState.metadata = await metaRes.json();
    populateMetadataUI(AppState.metadata);

    const [limite, bairros, vias, hidro, edifProj, quadras, lotes] = await Promise.all([
      fetch('data/limite_mario_campos.geojson').then(r => r.json()),
      fetch('data/bairros_limites.geojson').then(r => r.json()),
      fetch('data/vias.geojson').then(r => r.json()),
      fetch('data/hidrografia.geojson').then(r => r.json()),
      fetch('data/edificacoes_projetadas.geojson').then(r => r.json()),
      fetch('data/quadras.geojson').then(r => r.json()),
      fetch('data/lotes_cadastrais.geojson').then(r => r.json())
    ]);

    AppState.data.limite = limite;
    AppState.data.bairros = bairros;
    AppState.data.vias = vias;
    AppState.data.hidrografia = hidro;
    AppState.data.edificacoes_projetadas = edifProj;
    AppState.data.quadras = quadras;
    AppState.data.lotes = lotes;

    // Atualiza imediatamente o indicador de edificações projetadas no cabeçalho
    const headerEdifEl = document.getElementById('header-stat-edif');
    if (headerEdifEl && edifProj && edifProj.features) {
      headerEdifEl.textContent = edifProj.features.length.toLocaleString('pt-BR');
    }

    precomputeFeatureCenters();

    setupLayers();
    setupSearchIndex();
    setupAttributeTable();
    setupCharts();
    renderBairrosLegend();

    if (AppState.cadastralLabels && AppState.cadastralLabels.active) {
      updateCadastralLabels();
    }

    if (loadingIndicator) loadingIndicator.style.display = 'none';
  } catch (err) {
    console.error('Erro ao carregar dados:', err);
    if (loadingIndicator) {
      loadingIndicator.innerHTML = `<span style="color:#ef4444;font-weight:600;"><i class="fa-solid fa-triangle-exclamation"></i> Erro ao carregar dados geoespaciais.</span>`;
    }
  }
}

/* ==========================================================
   4. CONFIGURAÇÃO E ESTILIZAÇÃO DAS CAMADAS
   ========================================================== */
function setupLayers() {
  // Limpar camadas existentes se estiver re-executando (ex: após atualização de shapefiles)
  if (AppState.layers) {
    Object.keys(AppState.layers).forEach(k => {
      if (AppState.layers[k] && AppState.map.hasLayer(AppState.layers[k])) {
        AppState.map.removeLayer(AppState.layers[k]);
      }
    });
  }

  // 1. LIMITE MUNICIPAL (EM COR VERMELHA, APENAS REPRESENTATIVO, NÃO CLICÁVEL)
  AppState.layers['limite'] = L.geoJSON(AppState.data.limite, {
    interactive: false,
    style: {
      color: '#dc2626',       // Vermelho vivo
      weight: 4.5,            // Traço espesso e destacado
      dashArray: '9, 6',      // Estilo clássico de limite municipal
      fillColor: '#ef4444',
      fillOpacity: 0.05
    }
  }).addTo(AppState.map);

  // 3. LOTES CADASTRAIS (TODOS OS LOTES NAS CORES CORRESPONDENTES DO BAIRRO COM PERÍMETRO BRANCO)
  const lotesSlider = document.querySelector('.opacity-slider[data-layer="lotes"]');
  const initialLotFillOpacity = lotesSlider ? (parseFloat(lotesSlider.value) / 100) * 0.75 : 0.60;

  AppState.layers['lotes'] = L.geoJSON(AppState.data.lotes, {
    style: (feature) => {
      const p = feature.properties;
      const bColor = getBairroColor(p.bairro_pasta || p.nome_bairro);
      return {
        color: '#ffffff',
        weight: 1.2,
        opacity: 0.95,
        fillColor: bColor,
        fillOpacity: initialLotFillOpacity
      };
    },
    onEachFeature: (feat, layer) => {
      const p = feat.properties;
      const bColor = getBairroColor(p.bairro_pasta || p.nome_bairro);
      
      layer.bindTooltip(`
        <div style="display:flex;align-items:center;gap:6px;">
          <span style="display:inline-block;width:9px;height:9px;background:${bColor};border-radius:2px;"></span>
          <b>Lote ${p.lote || '-'}</b> | Q: ${p.quadra || '-'}
        </div>
        <div style="font-size:0.75rem;color:#475569;">${p.nome_bairro || ''}</div>
      `, { sticky: true });

      layer.on('click', (e) => {
        if (AppState.measureState && AppState.measureState.active) {
          L.DomEvent.stopPropagation(e);
          if (window.handleMeasureClick) window.handleMeasureClick(e.latlng);
          return;
        }
        L.DomEvent.stopPropagation(e);
        if (AppState.streetView && AppState.streetView.active) {
          openStreetView(e.latlng.lat, e.latlng.lng);
          return;
        }
        openCadastrePopup(feat, layer);
      });
    }
  }).addTo(AppState.map);

  // 3.5. Edificações Projetadas (Satélite)
  AppState.layers['edificacoes_projetadas'] = L.geoJSON(AppState.data.edificacoes_projetadas, {
    style: {
      color: '#c2410c',
      weight: 1.2,
      fillColor: '#f97316',
      fillOpacity: 0.65
    },
    onEachFeature: (feat, layer) => {
      const p = feat.properties;
      const area = Number(p.area_m2).toLocaleString('pt-BR', { minimumFractionDigits: 2 });
      layer.bindTooltip(`
        <div style="display:flex;align-items:center;gap:6px;">
          <span style="display:inline-block;width:9px;height:9px;background:#f97316;border-radius:2px;"></span>
          <b style="color:#c2410c;">Edificação Projetada</b>
        </div>
        <div style="font-size:0.8rem;margin-top:2px;">
          Metragem: <b>${area} m²</b>
        </div>
        <div style="font-size:0.75rem;color:#64748b;">${p.nome_bairro || ''}</div>
      `, { sticky: true });

      layer.on('click', (e) => {
        if (AppState.measureState && AppState.measureState.active) {
          L.DomEvent.stopPropagation(e);
          if (window.handleMeasureClick) window.handleMeasureClick(e.latlng);
          return;
        }
        L.DomEvent.stopPropagation(e);
        if (AppState.streetView && AppState.streetView.active) {
          openStreetView(e.latlng.lat, e.latlng.lng);
          return;
        }
        openEdificacaoProjetadaPopup(feat, layer);
      });
    }
  });

  // 4. Quadras Urbanas (Camada puramente representativa e visual - sem cliques ou popups)
  AppState.layers['quadras'] = L.geoJSON(AppState.data.quadras, {
    interactive: false,
    style: {
      color: '#312e81',
      weight: 2,
      dashArray: '4, 4',
      fillColor: '#6366f1',
      fillOpacity: 0.08
    }
  });

  // 6. Vias Urbanas
  AppState.layers['vias'] = L.geoJSON(AppState.data.vias, {
    style: {
      color: '#475569',
      weight: 2.2,
      opacity: 0.85
    },
    onEachFeature: (feat, layer) => {
      layer.bindTooltip("<b>Via Urbana / Logradouro</b>", { sticky: true });
      layer.on('click', (e) => {
        if (AppState.measureState && AppState.measureState.active) {
          L.DomEvent.stopPropagation(e);
          if (window.handleMeasureClick) window.handleMeasureClick(e.latlng);
          return;
        }
        L.DomEvent.stopPropagation(e);
        if (AppState.streetView && AppState.streetView.active) {
          openStreetView(e.latlng.lat, e.latlng.lng);
          return;
        }
        openGenericPopup(feat, layer, "Via Urbana");
      });
    }
  });

  // 7. Recursos Hídricos
  AppState.layers['hidrografia'] = L.geoJSON(AppState.data.hidrografia, {
    style: {
      color: '#0284c7',
      weight: 2.5,
      fillColor: '#38bdf8',
      fillOpacity: 0.6
    },
    onEachFeature: (feat, layer) => {
      layer.bindTooltip("<b>Recurso Hídrico</b>", { sticky: true });
      layer.on('click', (e) => {
        if (AppState.measureState && AppState.measureState.active) {
          L.DomEvent.stopPropagation(e);
          if (window.handleMeasureClick) window.handleMeasureClick(e.latlng);
          return;
        }
        L.DomEvent.stopPropagation(e);
        if (AppState.streetView && AppState.streetView.active) {
          openStreetView(e.latlng.lat, e.latlng.lng);
          return;
        }
        openGenericPopup(feat, layer, "Recurso Hídrico");
      });
    }
  });

  if (AppState.layers['limite']) {
    AppState.map.fitBounds(AppState.layers['limite'].getBounds(), { padding: [20, 20] });
  }

  setupLayerTreeEvents();
}

/* ==========================================================
   5. POPUP COMPLETO COM TODOS OS DADOS DA FEICAO
   ========================================================== */
function openCadastrePopup(feat, layer) {
  if (AppState.measureState && AppState.measureState.active) return;
  const p = feat.properties || {};
  
  // Salva a feição selecionada para impressão direta
  AppState.currentLotFeature = feat;
  window._currentPopupFeature = feat;

  // Destacar lote selecionado
  AppState.highlightLayer.clearLayers();
  AppState.highlightLayer.addData(feat);

  const bColor = getBairroColor(p.bairro_pasta || p.nome_bairro);
  const center = layer.getBounds ? layer.getBounds().getCenter() : AppState.map.getCenter();

  const lote = p.lote ? String(p.lote).replace(/\.$/, '') : '-';
  const quadra = p.quadra ? String(p.quadra).replace(/\.$/, '') : '-';
  const bairro = p.nome_bairro || '-';

  // Montar tabela contendo os dados da feição na ordem solicitada
  let allRowsHtml = '';
  const orderedKeys = Object.keys(p);

  // Ordem estrita solicitada: Inscrição Imobiliária, Bairro, Distrito, Código do Bairro, Quadra, Lote, Unidade, seguidos por Número Predial, Área do Terreno, Zoneamento, Situação, Titular, Matrícula
  const priority = ['insc_imob', 'nome_bairro', 'distrito', 'bairro_cod', 'quadra', 'lote', 'unidade', 'numero_predial', 'area_m2', 'zoneamento', 'situacao', 'titular', 'matricula'];
  orderedKeys.sort((a, b) => {
    const ia = priority.indexOf(a);
    const ib = priority.indexOf(b);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.localeCompare(b);
  });

  orderedKeys.forEach(k => {
    // Remover campo de pasta / código do bairro conforme solicitação
    if (k === 'bairro_pasta') return;

    const rawVal = p[k];
    const label = FieldLabels[k] || k.replace(/_/g, ' ').toUpperCase();
    
    let displayVal = rawVal;
    if (rawVal === null || rawVal === undefined || rawVal === '') {
      displayVal = '<span style="color:#94a3b8;font-style:italic;">Não informado</span>';
    } else if (k === 'area_m2' && !isNaN(Number(rawVal))) {
      const numArea = Number(rawVal);
      if (numArea >= 10000) {
        displayVal = `<b>${numArea.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} m²</b> (${(numArea / 10000).toFixed(2)} ha)`;
      } else {
        displayVal = `<b>${numArea.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} m²</b>`;
      }
    } else if (k === 'insc_imob') {
      const cleanInsc = String(rawVal).replace(/\.{2,}/g, '.');
      displayVal = `<span style="font-family:monospace;font-weight:700;color:${bColor};">${cleanInsc}</span>`;
    } else if (typeof rawVal === 'string' && rawVal.endsWith('.')) {
      displayVal = rawVal.replace(/\.+$/, '');
    }

    allRowsHtml += `
      <div class="popup-row">
        <span class="popup-key">${label}:</span>
        <span class="popup-val">${displayVal}</span>
      </div>
    `;
  });

  // Exportar dados (removendo bairro_pasta)
  const exportProps = { ...p };
  delete exportProps.bairro_pasta;
  const jsonStr = JSON.stringify(exportProps, null, 2);

  const content = `
    <div class="cadastre-popup" style="border-top: 5px solid ${bColor};">
      <div class="popup-header" style="background: linear-gradient(135deg, ${bColor} 0%, #0f172a 100%);">
        <div style="display:flex;align-items:center;justify-content:space-between;">
          <span class="popup-badge" style="background:rgba(255,255,255,0.25);color:#ffffff;">Cadastro Técnico Imobiliário</span>
          <span style="font-size:0.7rem;color:#e2e8f0;background:rgba(0,0,0,0.3);padding:2px 8px;border-radius:999px;">
            <i class="fa-solid fa-circle" style="color:${bColor};font-size:0.55rem;margin-right:4px;"></i>${bairro}
          </span>
        </div>
        <div class="popup-title">Lote ${lote} &bull; Quadra ${quadra}</div>
        <div class="popup-subtitle">${bairro} &bull; Mário Campos - MG</div>
      </div>
      <div class="popup-body" style="max-height: 340px; overflow-y: auto;">
        ${allRowsHtml}
      </div>
      <div class="popup-footer">
        <button class="popup-btn-copy" style="color:#0284c7;border-color:#bae6fd;background:#f0f9ff;font-weight:700;" onclick="openPrintCadastreSheet()">
          <i class="fa-solid fa-print"></i> Imprimir Ficha / BIC
        </button>
        <button class="popup-btn-copy" onclick="copyAllProperties('${encodeURIComponent(jsonStr)}')">
          <i class="fa-solid fa-copy"></i> Copiar Dados
        </button>
        <button class="popup-btn-copy" onclick="zoomToFeature(${center.lat}, ${center.lng})">
          <i class="fa-solid fa-crosshairs"></i> Centralizar
        </button>
        <button class="popup-btn-copy" style="color:#d97706;border-color:#fde68a;background:#fffbeb;" onclick="openStreetView(${center.lat}, ${center.lng})">
          <i class="fa-solid fa-street-view"></i> Street View
        </button>
      </div>
    </div>
  `;

  L.popup({ offset: [0, -10], maxWidth: 410 })
    .setLatLng(center)
    .setContent(content)
    .openOn(AppState.map);
}

// Popup genérico para todas as outras camadas (Edificações, Vias, etc.)
function openGenericPopup(feat, layer, titulo) {
  if (AppState.measureState && AppState.measureState.active) return;
  const p = feat.properties || {};
  
  AppState.highlightLayer.clearLayers();
  AppState.highlightLayer.addData(feat);

  const center = layer.getBounds ? layer.getBounds().getCenter() : AppState.map.getCenter();

  let rowsHtml = '';
  const orderedKeys = Object.keys(p);
  const priority = ['insc_imob', 'nome_bairro', 'distrito', 'bairro_cod', 'quadra', 'lote', 'unidade', 'numero_predial', 'area_m2', 'zoneamento', 'situacao', 'titular', 'matricula'];
  orderedKeys.sort((a, b) => {
    const ia = priority.indexOf(a);
    const ib = priority.indexOf(b);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.localeCompare(b);
  });

  orderedKeys.forEach(k => {
    if (k === 'bairro_pasta') return;

    const rawVal = p[k];
    const label = FieldLabels[k] || k.replace(/_/g, ' ').toUpperCase();
    let displayVal = (rawVal !== null && rawVal !== undefined && rawVal !== '') ? rawVal : '<span style="color:#94a3b8;font-style:italic;">Não informado</span>';
    if (typeof displayVal === 'string') {
      if (k === 'insc_imob') {
        displayVal = displayVal.replace(/\.{2,}/g, '.');
      } else if (displayVal.endsWith('.')) {
        displayVal = displayVal.replace(/\.+$/, '');
      }
    }

    rowsHtml += `
      <div class="popup-row">
        <span class="popup-key">${label}:</span>
        <span class="popup-val">${displayVal}</span>
      </div>
    `;
  });

  const exportProps = { ...p };
  delete exportProps.bairro_pasta;
  const jsonStr = JSON.stringify(exportProps, null, 2);

  const content = `
    <div class="cadastre-popup">
      <div class="popup-header" style="background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);">
        <span class="popup-badge">Informações Geoespaciais</span>
        <div class="popup-title">${titulo}</div>
      </div>
      <div class="popup-body" style="max-height: 320px; overflow-y: auto;">
        ${rowsHtml}
      </div>
      <div class="popup-footer">
        <button class="popup-btn-copy" onclick="copyAllProperties('${encodeURIComponent(jsonStr)}')">
          <i class="fa-solid fa-copy"></i> Copiar Dados
        </button>
        <button class="popup-btn-copy" onclick="zoomToFeature(${center.lat}, ${center.lng})">
          <i class="fa-solid fa-crosshairs"></i> Centralizar
        </button>
        <button class="popup-btn-copy" style="color:#d97706;border-color:#fde68a;background:#fffbeb;" onclick="openStreetView(${center.lat}, ${center.lng})">
          <i class="fa-solid fa-street-view"></i> Street View
        </button>
      </div>
    </div>
  `;

  L.popup({ offset: [0, -10], maxWidth: 390 })
    .setLatLng(center)
    .setContent(content)
    .openOn(AppState.map);
}

// Popup especializado para Edificações Projetadas (Satélite) com Metragem em destaque
function openEdificacaoProjetadaPopup(feat, layer) {
  if (AppState.measureState && AppState.measureState.active) return;
  const p = feat.properties || {};
  
  AppState.highlightLayer.clearLayers();
  AppState.highlightLayer.addData(feat);

  const center = layer.getBounds ? layer.getBounds().getCenter() : AppState.map.getCenter();
  const areaNum = Number(p.area_m2) || 0;
  const areaFormatted = areaNum.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const perimFormatted = (Number(p.perimetro_m) || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const exportProps = { ...p };
  const jsonStr = JSON.stringify(exportProps, null, 2);

  const content = `
    <div class="cadastre-popup" style="border-top: 5px solid #ea580c;">
      <div class="popup-header" style="background: linear-gradient(135deg, #c2410c 0%, #0f172a 100%);">
        <div style="display:flex;align-items:center;justify-content:space-between;">
          <span class="popup-badge" style="background:rgba(255,255,255,0.25);color:#ffffff;">
            <i class="fa-solid fa-satellite" style="margin-right:4px;"></i>Edificação Projetada
          </span>
          <span style="font-size:0.7rem;color:#fed7aa;background:rgba(0,0,0,0.3);padding:2px 8px;border-radius:999px;">
            ${p.nome_bairro || 'Mário Campos'}
          </span>
        </div>
        <div class="popup-title">${p.id_edificacao || 'Edificação'}</div>
        <div class="popup-subtitle">Vetorização por Satélite &bull; Mário Campos - MG</div>
      </div>

      <div class="popup-body" style="max-height: 350px; overflow-y: auto;">
        <!-- Card de Destaque da Metragem -->
        <div style="background:#fff7ed;border:1.5px solid #ffedd5;padding:12px 14px;border-radius:8px;margin-bottom:12px;display:flex;align-items:center;justify-content:space-between;box-shadow:0 1px 3px rgba(0,0,0,0.05);">
          <div>
            <span style="font-size:0.72rem;font-weight:700;color:#c2410c;text-transform:uppercase;letter-spacing:0.5px;">
              <i class="fa-solid fa-ruler-combined" style="margin-right:4px;"></i>Metragem Construída / Projeção
            </span>
            <div style="font-size:1.45rem;font-weight:800;color:#9a3412;margin-top:2px;">
              ${areaFormatted} m²
            </div>
            <div style="font-size:0.7rem;color:#7c2d12;">Perímetro: <b>${perimFormatted} m</b></div>
          </div>
          <div style="font-size:2rem;color:#ea580c;opacity:0.85;">
            <i class="fa-solid fa-building"></i>
          </div>
        </div>

        <div class="popup-row">
          <span class="popup-key">Bairro / Região:</span>
          <span class="popup-val"><b>${p.nome_bairro || 'Zona Rural / Expansão'}</b></span>
        </div>
        <div class="popup-row">
          <span class="popup-key">Categoria:</span>
          <span class="popup-val">${p.categoria || 'Residencial / Comercial'}</span>
        </div>
        <div class="popup-row">
          <span class="popup-key">Confiabilidade:</span>
          <span class="popup-val"><span style="background:#dcfce7;color:#15803d;padding:2px 8px;border-radius:999px;font-weight:700;font-size:0.75rem;">${p.confianca_deteccao || '95%'}</span></span>
        </div>
        <div class="popup-row">
          <span class="popup-key">Fonte de Dados:</span>
          <span class="popup-val">${p.fonte || 'Imagens de Satélite de Alta Resolução'}</span>
        </div>
        <div class="popup-row">
          <span class="popup-key">Método:</span>
          <span class="popup-val">${p.metodo || 'Detecção e Vetorização por IA'}</span>
        </div>
      </div>

      <div class="popup-footer">
        <button class="popup-btn-copy" onclick="copyAllProperties('${encodeURIComponent(jsonStr)}')">
          <i class="fa-solid fa-copy"></i> Copiar Dados
        </button>
        <button class="popup-btn-copy" onclick="zoomToFeature(${center.lat}, ${center.lng})">
          <i class="fa-solid fa-crosshairs"></i> Centralizar
        </button>
        <button class="popup-btn-copy" style="color:#d97706;border-color:#fde68a;background:#fffbeb;" onclick="openStreetView(${center.lat}, ${center.lng})">
          <i class="fa-solid fa-street-view"></i> Street View
        </button>
      </div>
    </div>
  `;

  L.popup({ offset: [0, -10], maxWidth: 390 })
    .setLatLng(center)
    .setContent(content)
    .openOn(AppState.map);
}

window.copyAllProperties = function(encodedJson) {
  const jsonStr = decodeURIComponent(encodedJson);
  navigator.clipboard.writeText(jsonStr).then(() => {
    alert("Todos os dados do imóvel foram copiados para a área de transferência!");
  }).catch(() => {
    prompt("Dados do imóvel:", jsonStr);
  });
};

window.zoomToFeature = function(lat, lng) {
  AppState.map.setView([lat, lng], 18, { animate: true });
};

/* ==========================================================
   GOOGLE STREET VIEW 360° CONTROLLER
   ========================================================== */
window.toggleStreetViewTool = function(forceState) {
  const newState = (forceState !== undefined) ? forceState : !AppState.streetView.active;
  if (newState && AppState.measureState && AppState.measureState.active && window.resetMeasure) {
    window.resetMeasure();
  }
  AppState.streetView.active = newState;

  const btn = document.getElementById('tool-streetview');
  if (btn) btn.classList.toggle('active', newState);

  const banner = document.getElementById('streetview-active-banner');
  if (banner) banner.classList.toggle('active', newState);

  const mapContainer = document.querySelector('.map-container');
  if (mapContainer) mapContainer.classList.toggle('streetview-crosshair', newState);

  if (!newState && !document.getElementById('streetview-modal').classList.contains('active')) {
    if (AppState.streetView.marker) {
      AppState.map.removeLayer(AppState.streetView.marker);
      AppState.streetView.marker = null;
    }
  }
};

window.openStreetView = function(lat, lng, centerMap = true) {
  const modal = document.getElementById('streetview-modal');
  const iframe = document.getElementById('streetview-iframe');
  const loader = document.getElementById('streetview-loader');
  const coordsDisplay = document.getElementById('streetview-coords-display');
  const externalLink = document.getElementById('streetview-external-link');

  if (!modal || !iframe) return;

  const latNum = Number(lat);
  const lngNum = Number(lng);

  // Atualizar coordenadas exibidas no cabeçalho
  if (coordsDisplay) {
    coordsDisplay.textContent = `Lat: ${latNum.toFixed(6)} | Lng: ${lngNum.toFixed(6)} • Mário Campos - MG`;
  }

  // Link para o Google Maps panorâmico oficial
  if (externalLink) {
    externalLink.href = `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${latNum},${lngNum}`;
  }

  // Exibir loader enquanto iframe inicializa
  if (loader) loader.style.display = 'flex';

  iframe.onload = () => {
    if (loader) loader.style.display = 'none';
  };

  // URL oficial de embed do Google Street View 360°
  iframe.src = `https://maps.google.com/maps?q=&layer=c&cbll=${latNum},${lngNum}&cbp=11,0,0,0,0&output=svembed`;

  modal.classList.add('active');

  // Adicionar ou mover marcador do Pegman no mapa
  const pegmanIcon = L.divIcon({
    className: 'pegman-marker-icon',
    html: '<div class="pegman-pin" title="Arraste para reposicionar o Street View"><i class="fa-solid fa-street-view"></i></div>',
    iconSize: [38, 38],
    iconAnchor: [19, 38]
  });

  if (!AppState.streetView.marker) {
    AppState.streetView.marker = L.marker([latNum, lngNum], {
      icon: pegmanIcon,
      draggable: true,
      zIndexOffset: 1000
    }).addTo(AppState.map);

    AppState.streetView.marker.on('dragend', (e) => {
      const pos = e.target.getLatLng();
      openStreetView(pos.lat, pos.lng, false);
    });
  } else {
    AppState.streetView.marker.setLatLng([latNum, lngNum]);
    if (!AppState.map.hasLayer(AppState.streetView.marker)) {
      AppState.streetView.marker.addTo(AppState.map);
    }
  }

  if (centerMap) {
    AppState.map.panTo([latNum, lngNum], { animate: true });
  }
};

window.closeStreetView = function() {
  const modal = document.getElementById('streetview-modal');
  const iframe = document.getElementById('streetview-iframe');
  if (modal) modal.classList.remove('active');
  if (iframe) iframe.src = '';

  if (AppState.streetView.marker) {
    AppState.map.removeLayer(AppState.streetView.marker);
    AppState.streetView.marker = null;
  }
};

window.toggleMaximizeStreetView = function() {
  const dialog = document.getElementById('streetview-dialog');
  const icon = document.getElementById('streetview-maximize-icon');
  if (!dialog) return;

  const isMax = dialog.classList.toggle('maximized');
  if (icon) {
    icon.className = isMax ? 'fa-solid fa-compress' : 'fa-solid fa-expand';
  }
};

/* ==========================================================
   6. CONTROLE DE CAMADAS (ÁRVORE & SLIDERS)
   ========================================================== */
function setupLayerTreeEvents() {
  document.querySelectorAll('.layer-checkbox').forEach(cb => {
    cb.addEventListener('change', () => {
      const layerKey = cb.getAttribute('data-layer');
      const layer = AppState.layers[layerKey];
      if (!layer) return;

      if (cb.checked) {
        AppState.map.addLayer(layer);
      } else {
        AppState.map.removeLayer(layer);
      }
    });
  });

  document.querySelectorAll('.opacity-slider').forEach(slider => {
    slider.addEventListener('input', () => {
      const layerKey = slider.getAttribute('data-layer');
      const layer = AppState.layers[layerKey];
      const val = parseFloat(slider.value) / 100;
      
      const valSpan = slider.parentElement.querySelector('span');
      if (valSpan) valSpan.textContent = `${slider.value}%`;

      if (layer) {
        if (layerKey === 'lotes') {
          layer.eachLayer(l => {
            const p = l.feature && l.feature.properties;
            if (!p) return;
            const isMatch = !AppState.selectedBairro || (p.bairro_pasta === AppState.selectedBairro || p.nome_bairro === AppState.selectedBairro);
            if (isMatch && l.setStyle) {
              l.setStyle({
                fillOpacity: val * 0.75,
                opacity: 0.95,
                color: '#ffffff',
                weight: 1.2
              });
            }
          });
        } else {
          layer.eachLayer(l => {
            if (l.setStyle) {
              l.setStyle({
                fillOpacity: val * 0.5,
                opacity: val
              });
            }
          });
        }
      }
    });
  });

  document.querySelectorAll('.btn-zoom-layer').forEach(btn => {
    btn.addEventListener('click', () => {
      const layerKey = btn.getAttribute('data-layer');
      const layer = AppState.layers[layerKey];
      if (layer && AppState.map.hasLayer(layer)) {
        AppState.map.fitBounds(layer.getBounds(), { padding: [30, 30] });
      }
    });
  });
}

/* ==========================================================
   7. LEGENDA DINÂMICA COM OS 33 BAIRROS E SUAS CORES
   ========================================================== */
function renderBairrosLegend() {
  const container = document.getElementById('bairros-legend-list');
  if (!container || !AppState.metadata) return;

  let html = '';
  AppState.metadata.bairros.forEach(b => {
    const bColor = getBairroColor(b.pasta);
    html += `
      <div style="display:flex;align-items:center;justify-content:space-between;padding:4px 6px;border-radius:4px;cursor:pointer;transition:background 0.15s;" onmouseover="this.style.background='#f1f5f9'" onmouseout="this.style.background='transparent'" onclick="zoomToBairroByFolder('${b.pasta}')">
        <div style="display:flex;align-items:center;gap:8px;font-size:0.78rem;">
          <span style="width:12px;height:12px;border-radius:3px;background:${bColor};border:1.5px solid #ffffff;box-shadow:0 0 0 1px #cbd5e1;flex-shrink:0;"></span>
          <span style="font-weight:500;">${b.codigo} - ${b.nome}</span>
        </div>
        <span style="font-size:0.7rem;background:#e2e8f0;padding:1px 6px;border-radius:999px;font-weight:600;color:#475569;">${b.lotes} lotes</span>
      </div>
    `;
  });

  container.innerHTML = html;
}

window.zoomToBairroByFolder = function(folder) {
  const selectSearchBairro = document.getElementById('search-bairro');
  if (selectSearchBairro) {
    selectSearchBairro.value = folder;
  }
  applyBairroFilter(folder);
};

/* ==========================================================
   8. SELETOR RÁPIDO DE BAIRRO
   ========================================================== */
function populateMetadataUI(meta) {
  document.getElementById('header-stat-lotes').textContent = meta.total_lotes.toLocaleString('pt-BR');
  const totalEdifProj = (AppState.data && AppState.data.edificacoes_projetadas && AppState.data.edificacoes_projetadas.features)
    ? AppState.data.edificacoes_projetadas.features.length
    : (meta.total_edificacoes_projetadas || meta.total_edificacoes || 8600);
  document.getElementById('header-stat-edif').textContent = totalEdifProj.toLocaleString('pt-BR');
  document.getElementById('header-stat-vias').textContent = meta.total_vias.toLocaleString('pt-BR');
  document.getElementById('header-stat-bairros').textContent = meta.total_bairros;

  const badgeLotes = document.getElementById('badge-lotes');
  if (badgeLotes && meta.total_lotes) {
    badgeLotes.textContent = meta.total_lotes.toLocaleString('pt-BR');
  }

  const badgeProj = document.getElementById('badge-edificacoes-projetadas');
  if (badgeProj) {
    badgeProj.textContent = totalEdifProj.toLocaleString('pt-BR');
  }

  const selectSearchBairro = document.getElementById('search-bairro');
  if (selectSearchBairro) {
    meta.bairros.forEach(b => {
      const opt = document.createElement('option');
      opt.value = b.pasta;
      opt.textContent = `${b.codigo} - ${b.nome} (${b.lotes} lotes)`;
      selectSearchBairro.appendChild(opt);
    });
  }

  window.zoomToBairro = function(selectedFolder) {
    if (!selectedFolder) {
      if (AppState.layers['limite']) {
        AppState.map.fitBounds(AppState.layers['limite'].getBounds());
      }
      return;
    }

    let foundBounds = null;

    // 1. Prioridade: Obter limites diretamente da camada de bairros_limites
    if (AppState.data.bairros && AppState.data.bairros.features) {
      const bFeature = AppState.data.bairros.features.find(f => f.properties && f.properties.pasta === selectedFolder);
      if (bFeature) {
        const tempLayer = L.geoJSON(bFeature);
        const bBounds = tempLayer.getBounds();
        if (bBounds && bBounds.isValid()) {
          foundBounds = bBounds;
        }
      }
    }

    // 2. Fallback: calcular a partir dos lotes cadastrais com validação geográfica estrita
    if (!foundBounds && AppState.layers['lotes']) {
      const bGroup = L.featureGroup();
      AppState.layers['lotes'].eachLayer(l => {
        if (l.feature && l.feature.properties && l.feature.properties.bairro_pasta === selectedFolder) {
          const bounds = l.getBounds ? l.getBounds() : null;
          if (bounds && bounds.isValid()) {
            const c = bounds.getCenter();
            if (c.lat > -21.0 && c.lat < -19.0 && c.lng > -45.0 && c.lng < -43.0) {
              bGroup.addLayer(l);
            }
          }
        }
      });
      if (bGroup.getLayers().length > 0) {
        foundBounds = bGroup.getBounds();
      }
    }

    if (foundBounds && foundBounds.isValid()) {
      AppState.map.fitBounds(foundBounds, { padding: [40, 40] });
    }
  };
}

/* ==========================================================
   8.5 FILTRO EXCLUSIVO DE BAIRRO
   ========================================================== */
function applyBairroFilter(bairroPasta) {
  AppState.selectedBairro = bairroPasta || null;
  const opacityInput = document.querySelector('.opacity-slider[data-layer="lotes"]');
  const baseOpacity = opacityInput ? parseFloat(opacityInput.value) / 100 : 0.8;

  // Garantir que a camada de lotes esteja ativa no mapa se um bairro for selecionado
  const lotesCheckbox = document.querySelector('.layer-checkbox[data-layer="lotes"]');
  if (bairroPasta && AppState.layers['lotes'] && !AppState.map.hasLayer(AppState.layers['lotes'])) {
    AppState.map.addLayer(AppState.layers['lotes']);
    if (lotesCheckbox) lotesCheckbox.checked = true;
  }

  if (AppState.layers['lotes']) {
    AppState.layers['lotes'].eachLayer(layer => {
      const p = layer.feature && layer.feature.properties;
      if (!p) return;
      const bColor = getBairroColor(p.bairro_pasta || p.nome_bairro);
      const isMatch = !bairroPasta || p.bairro_pasta === bairroPasta || p.nome_bairro === bairroPasta;

      if (isMatch) {
        layer.setStyle({
          opacity: 0.95,
          fillOpacity: baseOpacity * 0.75,
          color: '#ffffff',
          fillColor: bColor,
          weight: 1.3
        });
        const el = layer.getElement ? layer.getElement() : null;
        if (el) {
          el.style.display = '';
          el.style.pointerEvents = 'auto';
        }
      } else {
        layer.setStyle({
          opacity: 0,
          fillOpacity: 0,
          weight: 0
        });
        const el = layer.getElement ? layer.getElement() : null;
        if (el) {
          el.style.display = 'none';
          el.style.pointerEvents = 'none';
        }
      }
    });
  }

  // Zoom no bairro selecionado ou nos limites municipais
  if (bairroPasta && window.zoomToBairro) {
    window.zoomToBairro(bairroPasta);
  } else if (!bairroPasta && AppState.layers['limite']) {
    AppState.map.fitBounds(AppState.layers['limite'].getBounds(), { padding: [30, 30] });
  }

  // Atualizar rótulos cadastrais se ativos
  if (AppState.cadastralLabels && AppState.cadastralLabels.active && window.updateCadastralLabels) {
    window.updateCadastralLabels();
  }
}
window.applyBairroFilter = applyBairroFilter;

/* ==========================================================
   9. BUSCA CADASTRAL AVANÇADA (LOTE, QUADRA E BAIRRO)
   ========================================================== */
function normalizeCode(val) {
  if (!val) return '';
  return String(val).trim().replace(/\.$/, '').replace(/^0+/, '').toLowerCase();
}

function setupSearchIndex() {
  const selectBairro = document.getElementById('search-bairro');
  const inputQuadra = document.getElementById('search-quadra');
  const inputLote = document.getElementById('search-lote');
  const inputGeral = document.getElementById('search-geral');
  const btnDoSearch = document.getElementById('btn-do-search');
  const btnClearSearch = document.getElementById('btn-clear-search');
  const countBadge = document.getElementById('search-count-badge');
  const searchResults = document.getElementById('search-results');

  function doSearch(autoZoomSingle = true) {
    const bairroVal = selectBairro ? selectBairro.value : '';
    const quadraVal = inputQuadra ? inputQuadra.value.trim() : '';
    const loteVal = inputLote ? inputLote.value.trim() : '';
    const geralVal = inputGeral ? inputGeral.value.trim().toLowerCase() : '';

    const hasCriteria = bairroVal || quadraVal || loteVal || geralVal;

    if (!hasCriteria) {
      if (countBadge) countBadge.style.display = 'none';
      searchResults.innerHTML = `
        <div style="text-align:center;color:#94a3b8;padding:30px 10px;font-size:0.8rem;">
          <i class="fa-solid fa-search" style="font-size:1.8rem;margin-bottom:10px;opacity:0.4;"></i><br>
          Preencha o <b>Bairro</b>, <b>Quadra</b> e/ou <b>Lote</b> acima e clique em <b>Consultar</b> para localizar o imóvel.
        </div>
      `;
      return;
    }

    const normQuadra = normalizeCode(quadraVal);
    const normLote = normalizeCode(loteVal);

    const allFeatures = AppState.data.lotes.features;
    const matches = [];

    for (let i = 0; i < allFeatures.length; i++) {
      const ft = allFeatures[i];
      const p = ft.properties;

      // 1. Filtro de Bairro
      if (bairroVal && p.bairro_pasta !== bairroVal) {
        continue;
      }

      // 2. Filtro de Quadra
      if (normQuadra) {
        const ftQuadraNorm = normalizeCode(p.quadra);
        const ftQuadraRaw = String(p.quadra || '').toLowerCase();
        if (ftQuadraNorm !== normQuadra && !ftQuadraRaw.includes(quadraVal.toLowerCase())) {
          continue;
        }
      }

      // 3. Filtro de Lote
      if (normLote) {
        const ftLoteNorm = normalizeCode(p.lote);
        const ftLoteRaw = String(p.lote || '').toLowerCase();
        if (ftLoteNorm !== normLote && !ftLoteRaw.includes(loteVal.toLowerCase())) {
          continue;
        }
      }

      // 4. Filtro Geral (Inscrição Imobiliária, Titular, Matrícula, Número Predial ou Situação)
      if (geralVal) {
        const insc = String(p.insc_imob || '').toLowerCase();
        const tit = String(p.titular || '').toLowerCase();
        const mat = String(p.matricula || '').toLowerCase();
        const num = String(p.numero_predial || '').toLowerCase();
        const sit = String(p.situacao || '').toLowerCase();
        if (!insc.includes(geralVal) && !tit.includes(geralVal) && !mat.includes(geralVal) && !num.includes(geralVal) && !sit.includes(geralVal)) {
          continue;
        }
      }

      matches.push(ft);
      if (matches.length >= 80) break;
    }

    // Exibir badge de contagem
    if (countBadge) {
      countBadge.style.display = 'inline-block';
      countBadge.textContent = `${matches.length} ${matches.length === 1 ? 'encontrado' : 'encontrados'}`;
      countBadge.style.background = matches.length > 0 ? '#dbeafe' : '#fee2e2';
      countBadge.style.color = matches.length > 0 ? '#1d4ed8' : '#dc2626';
    }

    renderSearchResults(matches);

    // Se encontrou exatamente 1 resultado e solicitado zoom automático
    if (matches.length === 1 && autoZoomSingle) {
      zoomToSearchResult(0);
    } else if (matches.length > 1 && autoZoomSingle) {
      const validLayers = [];
      matches.forEach(m => {
        const lyr = L.geoJSON(m);
        const b = lyr.getBounds();
        if (b && b.isValid()) {
          const c = b.getCenter();
          if (c.lat > -21.0 && c.lat < -19.0 && c.lng > -45.0 && c.lng < -43.0) {
            validLayers.push(lyr);
          }
        }
      });
      if (validLayers.length > 0) {
        const tempGroup = L.featureGroup(validLayers);
        AppState.map.fitBounds(tempGroup.getBounds(), { padding: [40, 40], maxZoom: 18 });
      }
    }
  }

  // Eventos de clique e teclado
  if (btnDoSearch) {
    btnDoSearch.addEventListener('click', () => doSearch(true));
  }

  if (btnClearSearch) {
    btnClearSearch.addEventListener('click', () => {
      if (selectBairro) selectBairro.value = '';
      if (inputQuadra) inputQuadra.value = '';
      if (inputLote) inputLote.value = '';
      if (inputGeral) inputGeral.value = '';
      if (countBadge) countBadge.style.display = 'none';
      AppState.highlightLayer.clearLayers();
      AppState.map.closePopup();
      applyBairroFilter('');
      doSearch(false);
    });
  }

  [inputQuadra, inputLote, inputGeral].forEach(el => {
    if (el) {
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          doSearch(true);
        }
      });
      el.addEventListener('input', () => {
        doSearch(false);
      });
    }
  });

  if (selectBairro) {
    selectBairro.addEventListener('change', () => {
      applyBairroFilter(selectBairro.value);
      doSearch(true);
    });
  }
}

function renderSearchResults(features) {
  const container = document.getElementById('search-results');
  if (!features.length) {
    container.innerHTML = `
      <div style="text-align:center;color:#ef4444;padding:24px 10px;font-size:0.82rem;background:#fef2f2;border:1px solid #fecaca;border-radius:6px;">
        <i class="fa-solid fa-triangle-exclamation" style="font-size:1.6rem;margin-bottom:8px;"></i><br>
        Nenhum lote localizado com os critérios informados.<br>
        <span style="font-size:0.72rem;color:#64748b;">Verifique o número do lote, quadra ou selecione outro bairro.</span>
      </div>
    `;
    return;
  }

  let html = '';
  features.forEach((f, idx) => {
    const p = f.properties;
    const bColor = getBairroColor(p.bairro_pasta || p.nome_bairro);
    const quadra = p.quadra ? String(p.quadra).replace(/\.$/, '') : '-';
    const lote = p.lote ? String(p.lote).replace(/\.$/, '') : '-';
    const area = p.area_m2 ? `${Number(p.area_m2).toLocaleString('pt-BR')} m²` : 'Área não informada';
    
    html += `
      <div class="search-result-item" onclick="zoomToSearchResult(${idx})" style="border-left: 5px solid ${bColor};">
        <div class="result-insc">
          <span style="font-size:0.9rem;font-weight:700;color:#0f172a;">
            Lote <b>${lote}</b> &bull; Quadra <b>${quadra}</b>
          </span>
          <span style="font-size:0.72rem;color:${bColor};font-family:monospace;font-weight:700;background:${bColor}15;padding:2px 6px;border-radius:4px;">
            ${(p.insc_imob || 'S/ Inscrição').replace(/\.{2,}/g, '.')}
          </span>
        </div>
        <div class="result-details" style="margin-top:6px;">
          <span class="result-tag" style="background:${bColor}15;color:${bColor};font-weight:600;">
            <i class="fa-solid fa-location-dot"></i> ${p.nome_bairro || '-'}
          </span>
          <span class="result-tag"><i class="fa-solid fa-ruler-combined"></i> ${area}</span>
          ${p.titular ? `<span class="result-tag" style="color:#0f172a;font-weight:500;"><i class="fa-solid fa-user"></i> ${p.titular}</span>` : ''}
          ${p.zoneamento ? `<span class="result-tag" style="background:#e0f2fe;color:#0369a1;">${p.zoneamento}</span>` : ''}
          ${p.situacao ? `<span class="result-tag" style="background:#fef3c7;color:#92400e;font-weight:600;"><i class="fa-solid fa-tag"></i> ${p.situacao}</span>` : ''}
          ${p.numero_predial ? `<span class="result-tag" style="background:#ecfdf5;color:#065f46;font-weight:600;"><i class="fa-solid fa-house-chimney"></i> Nº ${p.numero_predial}</span>` : ''}
        </div>
      </div>
    `;
  });

  window._currentSearchMatches = features;
  container.innerHTML = html;
}

window.zoomToSearchResult = function(idx) {
  const ft = window._currentSearchMatches[idx];
  if (!ft) return;

  const tempLayer = L.geoJSON(ft);
  const bounds = tempLayer.getBounds();
  AppState.map.fitBounds(bounds, { maxZoom: 19, padding: [40, 40] });

  AppState.highlightLayer.clearLayers();
  AppState.highlightLayer.addData(ft);
  openCadastrePopup(ft, tempLayer.getLayers()[0]);
};

/* ==========================================================
   10. TABELA DE ATRIBUTOS COM EXPORTAÇÃO CSV
   ========================================================== */
function setupAttributeTable() {
  AppState.filteredLotes = AppState.data.lotes.features;
  renderTablePage();

  const searchInput = document.getElementById('table-search');
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      const q = searchInput.value.toLowerCase();
      AppState.filteredLotes = AppState.data.lotes.features.filter(f => {
        const p = f.properties;
        return (p.insc_imob && p.insc_imob.toLowerCase().includes(q)) ||
               (p.nome_bairro && p.nome_bairro.toLowerCase().includes(q)) ||
               (p.titular && p.titular.toLowerCase().includes(q)) ||
               (p.matricula && p.matricula.toLowerCase().includes(q)) ||
               (p.numero_predial && String(p.numero_predial).toLowerCase().includes(q)) ||
               (p.situacao && p.situacao.toLowerCase().includes(q)) ||
               (p.quadra && String(p.quadra).toLowerCase().includes(q)) ||
               (p.lote && p.lote.toLowerCase().includes(q));
      });
      AppState.tablePage = 1;
      renderTablePage();
    });
  }

  document.getElementById('table-prev-page').addEventListener('click', () => {
    if (AppState.tablePage > 1) {
      AppState.tablePage--;
      renderTablePage();
    }
  });

  document.getElementById('table-next-page').addEventListener('click', () => {
    const maxPage = Math.ceil(AppState.filteredLotes.length / AppState.tablePageSize);
    if (AppState.tablePage < maxPage) {
      AppState.tablePage++;
      renderTablePage();
    }
  });

  document.getElementById('btn-export-csv').addEventListener('click', exportTableToCSV);
}

function renderTablePage() {
  const tbody = document.getElementById('attribute-table-body');
  const start = (AppState.tablePage - 1) * AppState.tablePageSize;
  const pageItems = AppState.filteredLotes.slice(start, start + AppState.tablePageSize);

  let rows = '';
  pageItems.forEach((f, idx) => {
    const p = f.properties;
    const bColor = getBairroColor(p.bairro_pasta || p.nome_bairro);
    rows += `
      <tr onclick="zoomToTableFeature(${start + idx})">
        <td style="font-weight:600;color:${bColor};font-family:monospace;">${(p.insc_imob || '-').replace(/\.{2,}/g, '.')}</td>
        <td><span style="display:inline-block;width:8px;height:8px;border-radius:2px;background:${bColor};margin-right:4px;"></span>${p.nome_bairro || '-'}</td>
        <td>${p.quadra ? String(p.quadra).replace(/\.+$/, '') : '-'}</td>
        <td>${p.lote ? String(p.lote).replace(/\.+$/, '') : '-'}</td>
        <td>${p.area_m2 ? `${p.area_m2} m²` : '-'}</td>
        <td>${p.zoneamento || '-'}</td>
        <td>${p.titular || '-'}</td>
      </tr>
    `;
  });

  tbody.innerHTML = rows;

  const total = AppState.filteredLotes.length;
  const maxPage = Math.ceil(total / AppState.tablePageSize) || 1;
  document.getElementById('table-page-info').textContent = `Página ${AppState.tablePage} de ${maxPage} (${total.toLocaleString('pt-BR')} lotes)`;
  
  document.getElementById('table-prev-page').disabled = (AppState.tablePage <= 1);
  document.getElementById('table-next-page').disabled = (AppState.tablePage >= maxPage);
}

window.zoomToTableFeature = function(globalIdx) {
  const ft = AppState.filteredLotes[globalIdx];
  if (!ft) return;

  const tempLayer = L.geoJSON(ft);
  AppState.map.fitBounds(tempLayer.getBounds(), { maxZoom: 19, padding: [50, 50] });

  AppState.highlightLayer.clearLayers();
  AppState.highlightLayer.addData(ft);
  openCadastrePopup(ft, tempLayer.getLayers()[0]);
};

function exportTableToCSV() {
  const data = AppState.filteredLotes.map(f => {
    const p = f.properties;
    return {
      'Inscrição Imobiliária': p.insc_imob || '',
      'Bairro': p.nome_bairro || '',
      'Distrito': p.distrito ? String(p.distrito).replace(/\.$/, '') : '',
      'Código do Bairro': p.bairro_cod ? String(p.bairro_cod).replace(/\.$/, '') : '',
      'Quadra': p.quadra ? String(p.quadra).replace(/\.$/, '') : '',
      'Lote': p.lote ? String(p.lote).replace(/\.$/, '') : '',
      'Unidade': p.unidade || '',
      'Número Predial': p.numero_predial || '',
      'Área (m²)': p.area_m2 || '',
      'Zoneamento': p.zoneamento || '',
      'Situação': p.situacao || '',
      'Titular': p.titular || '',
      'Matrícula': p.matricula || ''
    };
  });

  if (!data.length) return alert('Nenhum dado para exportar!');

  const headers = Object.keys(data[0]);
  let csvContent = '\uFEFF' + headers.join(';') + '\n';

  data.forEach(row => {
    const line = headers.map(h => `"${String(row[h]).replace(/"/g, '""')}"`).join(';');
    csvContent += line + '\n';
  });

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `cadastro_imobiliario_mario_campos_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/* ==========================================================
   11. MEDIÇÃO INTERATIVA (DISTÂNCIA E ÁREA)
   ========================================================== */
function initMeasureTools() {
  const panel = document.getElementById('measure-panel');
  const valEl = document.getElementById('measure-value');
  const titleEl = document.getElementById('measure-type-title');

  window.toggleMeasureTool = function(type) {
    if (AppState.measureState.active && AppState.measureState.type === type) {
      resetMeasure();
      return;
    }

    // Se o Street View estiver ativo, desativa para não haver sobreposição
    if (AppState.streetView && AppState.streetView.active && window.toggleStreetViewTool) {
      window.toggleStreetViewTool(false);
    }

    resetMeasure();
    AppState.measureState.active = true;
    AppState.measureState.type = type;
    AppState.measureState._lastClickTime = 0;

    // Bloquear e fechar imediatamente quaisquer popups abertos no mapa
    AppState.map.closePopup();
    AppState.map.eachLayer(l => {
      if (l.closeTooltip) {
        try { l.closeTooltip(); } catch(err) {}
      }
    });

    // Adiciona classe de bloqueio global ao body (bloqueia tooltips, popups e ajusta o cursor)
    document.body.classList.add('measuring-active');

    panel.classList.add('active');
    titleEl.textContent = (type === 'distance') ? 'Medição de Distância' : 'Medição de Área';
    valEl.textContent = (type === 'distance') ? '0,00 m' : '0,00 m²';

    document.querySelectorAll('.tool-btn').forEach(b => {
      if (b.id === 'tool-measure-distance' || b.id === 'tool-measure-area') {
        b.classList.remove('active');
      }
    });
    const activeBtn = document.getElementById(`tool-measure-${type}`);
    if (activeBtn) activeBtn.classList.add('active');

    AppState.map.getContainer().style.cursor = 'crosshair';
  };

  // Função para recalcular e atualizar medições e geometrias em tempo real
  function updateMeasurementDisplay() {
    const points = AppState.measureState.points;
    const type = AppState.measureState.type;

    if (type === 'distance') {
      if (points.length >= 2) {
        if (!AppState.measureState.line) {
          AppState.measureState.line = L.polyline(points, {
            color: '#ef4444',
            weight: 3,
            interactive: false
          }).addTo(AppState.map);
        } else {
          AppState.measureState.line.setLatLngs(points);
        }

        let totalDist = 0;
        for (let i = 1; i < points.length; i++) {
          totalDist += points[i - 1].distanceTo(points[i]);
        }

        if (totalDist > 1000) {
          valEl.textContent = `${(totalDist / 1000).toFixed(2)} km (${totalDist.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} m)`;
        } else {
          valEl.textContent = `${totalDist.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} m`;
        }
      } else if (points.length === 1) {
        if (AppState.measureState.line) {
          AppState.map.removeLayer(AppState.measureState.line);
          AppState.measureState.line = null;
        }
        valEl.textContent = '1 ponto (clique para traçar a linha)';
      } else {
        if (AppState.measureState.line) {
          AppState.map.removeLayer(AppState.measureState.line);
          AppState.measureState.line = null;
        }
        valEl.textContent = '0,00 m';
      }
    } else if (type === 'area') {
      if (points.length >= 3) {
        if (!AppState.measureState.polygon) {
          AppState.measureState.polygon = L.polygon(points, {
            color: '#ef4444',
            fillColor: '#ef4444',
            fillOpacity: 0.25,
            weight: 2,
            interactive: false
          }).addTo(AppState.map);
        } else {
          AppState.measureState.polygon.setLatLngs(points);
        }

        const areaM2 = calculatePolygonArea(points);
        if (areaM2 >= 10000) {
          valEl.textContent = `${(areaM2 / 10000).toFixed(2)} ha (${areaM2.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} m²)`;
        } else {
          valEl.textContent = `${areaM2.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} m²`;
        }
      } else {
        if (AppState.measureState.polygon) {
          AppState.map.removeLayer(AppState.measureState.polygon);
          AppState.measureState.polygon = null;
        }
        valEl.textContent = `${points.length} ponto${points.length === 1 ? '' : 's'} (mín. 3 para área)`;
      }
    }
  }

  // Cria um vértice arrastável e interativo para edição precisa do polígono
  function createVertexMarker(latlng) {
    const icon = L.divIcon({
      className: 'measure-vertex-icon',
      html: '<div class="measure-vertex-handle" title="Arraste para ajustar posição com precisão. Clique com o botão direito para remover o ponto."></div>',
      iconSize: [14, 14],
      iconAnchor: [7, 7]
    });

    const marker = L.marker(latlng, {
      draggable: true,
      icon: icon,
      zIndexOffset: 10000
    }).addTo(AppState.map);

    // Evita que o clique e mousedown no vértice propaguem para o mapa criando pontos duplicados
    marker.on('click', (e) => {
      L.DomEvent.stopPropagation(e);
    });
    marker.on('mousedown', (e) => {
      L.DomEvent.stopPropagation(e);
    });

    // Atualização fluida em tempo real durante o arraste
    marker.on('drag', () => {
      const idx = AppState.measureState.markers.indexOf(marker);
      if (idx !== -1) {
        AppState.measureState.points[idx] = marker.getLatLng();
        updateMeasurementDisplay();
      }
    });

    marker.on('dragend', () => {
      const idx = AppState.measureState.markers.indexOf(marker);
      if (idx !== -1) {
        AppState.measureState.points[idx] = marker.getLatLng();
        updateMeasurementDisplay();
      }
    });

    // Exclusão de vértice individual com clique direito
    marker.on('contextmenu', (e) => {
      L.DomEvent.stopPropagation(e);
      L.DomEvent.preventDefault(e);
      const idx = AppState.measureState.markers.indexOf(marker);
      if (idx !== -1) {
        AppState.map.removeLayer(marker);
        AppState.measureState.markers.splice(idx, 1);
        AppState.measureState.points.splice(idx, 1);
        updateMeasurementDisplay();
      }
    });

    return marker;
  }

  // Função centralizada para registrar pontos de medição sem interferência das camadas
  window.handleMeasureClick = function(latlng) {
    if (!AppState.measureState || !AppState.measureState.active) return;

    const now = Date.now();
    if (AppState.measureState._lastClickTime && (now - AppState.measureState._lastClickTime < 60)) {
      return;
    }
    AppState.measureState._lastClickTime = now;

    AppState.measureState.points.push(latlng);
    const marker = createVertexMarker(latlng);
    AppState.measureState.markers.push(marker);

    updateMeasurementDisplay();
  };

  AppState.map.on('click', (e) => {
    if (AppState.measureState && AppState.measureState.active) {
      window.handleMeasureClick(e.latlng);
    }
  });

  window.resetMeasure = function() {
    AppState.measureState.active = false;
    AppState.measureState.type = null;
    AppState.measureState.points = [];
    AppState.measureState._lastClickTime = 0;

    AppState.measureState.markers.forEach(m => {
      try { AppState.map.removeLayer(m); } catch(err) {}
    });
    AppState.measureState.markers = [];

    if (AppState.measureState.line) {
      AppState.map.removeLayer(AppState.measureState.line);
      AppState.measureState.line = null;
    }
    if (AppState.measureState.polygon) {
      AppState.map.removeLayer(AppState.measureState.polygon);
      AppState.measureState.polygon = null;
    }

    // Remove classe de bloqueio global do body
    document.body.classList.remove('measuring-active');

    panel.classList.remove('active');
    document.querySelectorAll('.tool-btn').forEach(b => {
      if (b.id === 'tool-measure-distance' || b.id === 'tool-measure-area') {
        b.classList.remove('active');
      }
    });
    AppState.map.getContainer().style.cursor = '';
  };
}

function calculatePolygonArea(latlngs) {
  if (latlngs.length < 3) return 0;
  const R = 6378137;
  let area = 0;
  for (let i = 0; i < latlngs.length; i++) {
    const j = (i + 1) % latlngs.length;
    const p1 = latlngs[i];
    const p2 = latlngs[j];
    area += (p2.lng - p1.lng) * (Math.PI / 180) * (2 + Math.sin(p1.lat * Math.PI / 180) + Math.sin(p2.lat * Math.PI / 180));
  }
  area = Math.abs(area * R * R / 2);
  return area;
}

/* ==========================================================
   12. RASTREADOR DE COORDENADAS (WGS84 & UTM 23S)
   ========================================================== */
function initCoordinateTracker() {
  const coordLat = document.getElementById('coord-lat');
  const coordLng = document.getElementById('coord-lng');
  const coordUtmX = document.getElementById('coord-utm-x');
  const coordUtmY = document.getElementById('coord-utm-y');
  const zoomLevel = document.getElementById('zoom-level');

  AppState.map.on('mousemove', (e) => {
    const lat = e.latlng.lat;
    const lng = e.latlng.lng;

    coordLat.textContent = lat.toFixed(5);
    coordLng.textContent = lng.toFixed(5);

    const utm = proj4("EPSG:4326", "EPSG:31983", [lng, lat]);
    coordUtmX.textContent = Math.round(utm[0]).toLocaleString('pt-BR');
    coordUtmY.textContent = Math.round(utm[1]).toLocaleString('pt-BR');
  });

  AppState.map.on('zoomend', () => {
    zoomLevel.textContent = `Zoom: ${AppState.map.getZoom()}`;
  });
}

/* ==========================================================
   13. DASHBOARD COM GRÁFICOS INTERATIVOS
   ========================================================== */
function setupCharts() {
  const meta = AppState.metadata;
  if (!meta) return;

  const sortedBairros = [...meta.bairros].sort((a, b) => b.lotes - a.lotes).slice(0, 10);
  const ctxBairros = document.getElementById('chart-bairros').getContext('2d');

  new Chart(ctxBairros, {
    type: 'bar',
    data: {
      labels: sortedBairros.map(b => b.nome),
      datasets: [{
        label: 'Total de Lotes',
        data: sortedBairros.map(b => b.lotes),
        backgroundColor: sortedBairros.map(b => getBairroColor(b.pasta)),
        borderRadius: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        x: { ticks: { font: { size: 10 } } },
        y: { beginAtZero: true }
      }
    }
  });

  const zoneCounts = {};
  AppState.data.lotes.features.forEach(f => {
    const z = f.properties.zoneamento || 'OUTROS';
    zoneCounts[z] = (zoneCounts[z] || 0) + 1;
  });

  const ctxZone = document.getElementById('chart-zoneamento').getContext('2d');
  new Chart(ctxZone, {
    type: 'doughnut',
    data: {
      labels: Object.keys(zoneCounts),
      datasets: [{
        data: Object.values(zoneCounts),
        backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#84cc16', '#06b6d4', '#94a3b8']
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: { boxWidth: 10, font: { size: 9 } }
        }
      }
    }
  });
}

/* ==========================================================
   14. CONTROLES DE INTERFACE & FERRAMENTAS DO MAPA
   ========================================================== */
function initUIControls() {
  const sidebar = document.getElementById('sidebar');
  const toggleBtn = document.getElementById('sidebar-toggle');
  const mapContainer = document.querySelector('.map-container');

  // Observa redimensionamento do container do mapa para expandir/recalcular tiles suavemente
  if (mapContainer && typeof ResizeObserver !== 'undefined') {
    const mapResizeObserver = new ResizeObserver(() => {
      if (AppState.map) {
        AppState.map.invalidateSize({ animate: false, pan: false });
      }
    });
    mapResizeObserver.observe(mapContainer);
  }

  // Recalcula o mapa também ao finalizar a transição CSS da barra lateral
  if (sidebar) {
    sidebar.addEventListener('transitionend', (e) => {
      if (e.propertyName === 'margin-left' && AppState.map) {
        AppState.map.invalidateSize({ animate: false });
      }
    });
  }

  toggleBtn.addEventListener('click', () => {
    sidebar.classList.toggle('collapsed');
    const isCollapsed = sidebar.classList.contains('collapsed');
    const icon = toggleBtn.querySelector('i');
    if (isCollapsed) {
      icon.className = 'fa-solid fa-chevron-right';
      toggleBtn.title = 'Expandir Painel de Camadas';
    } else {
      icon.className = 'fa-solid fa-chevron-left';
      toggleBtn.title = 'Recolher Painel de Camadas';
    }
    setTimeout(() => {
      if (AppState.map) AppState.map.invalidateSize({ animate: false });
    }, 320);
  });

  // Botão de recolher/expandir o seletor de mapas de fundo
  const basemapSwitcher = document.getElementById('basemap-switcher');
  const basemapToggleBtn = document.getElementById('basemap-toggle');
  if (basemapSwitcher && basemapToggleBtn) {
    basemapToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isCollapsed = basemapSwitcher.classList.toggle('collapsed');
      const chevron = basemapToggleBtn.querySelector('.basemap-chevron');
      if (chevron) {
        chevron.className = isCollapsed
          ? 'fa-solid fa-chevron-left basemap-chevron'
          : 'fa-solid fa-chevron-right basemap-chevron';
      }
      basemapToggleBtn.setAttribute('aria-expanded', String(!isCollapsed));
      basemapToggleBtn.title = isCollapsed
        ? 'Expandir opções de mapas'
        : 'Recolher opções de mapas';
    });
  }

  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      const target = btn.getAttribute('data-tab');
      document.getElementById(target).classList.add('active');

      if (sidebar.classList.contains('collapsed')) {
        sidebar.classList.remove('collapsed');
        toggleBtn.querySelector('i').className = 'fa-solid fa-chevron-left';
        setTimeout(() => AppState.map.invalidateSize(), 300);
      }
    });
  });

  initMeasureTools();

  document.getElementById('tool-home').addEventListener('click', () => {
    if (AppState.layers['limite']) {
      AppState.map.fitBounds(AppState.layers['limite'].getBounds(), { padding: [20, 20] });
    } else {
      AppState.map.setView([-20.0737, -44.1693], 14);
    }
  });

  document.getElementById('tool-locate').addEventListener('click', () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(pos => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        AppState.map.setView([lat, lng], 17);
        L.circleMarker([lat, lng], { radius: 7, color: '#3b82f6', fillColor: '#60a5fa', fillOpacity: 0.8 }).addTo(AppState.map).bindPopup("Você está aqui").openPopup();
      }, () => {
        alert("Não foi possível obter sua localização atual.");
      });
    }
  });

  document.getElementById('tool-clear-highlight').addEventListener('click', () => {
    AppState.highlightLayer.clearLayers();
    AppState.map.closePopup();
    if (AppState.measureState && AppState.measureState.active && window.resetMeasure) {
      window.resetMeasure();
    }
    if (AppState.swipeState && AppState.swipeState.active && window.toggleSwipeTool) {
      window.toggleSwipeTool(false);
    }
  });

  document.getElementById('tool-print').addEventListener('click', () => {
    handleGlobalPrint();
  });

  document.getElementById('btn-header-about').addEventListener('click', () => {
    alert("Geoportal Mário Campos - Cadastro Técnico Imobiliário 2023\nLimite Municipal em destaque Vermelho Oficial.\n33 Bairros mapeados com cores individuais e lotes correspondentes.");
  });

  const btnSyncShapefiles = document.getElementById('btn-sync-shapefiles');
  if (btnSyncShapefiles) {
    btnSyncShapefiles.addEventListener('click', async () => {
      const confirmSync = confirm(
        "Deseja reprocessar os Shapefiles da pasta de mapeamento e sincronizar as alterações diretamente no Geoportal Online (GitHub Pages)?\n\n" +
        "Esta ação irá atualizar os lotes, quadras, vias e bairros no Geoportal Local e enviar automaticamente as novidades para a versão online oficial."
      );
      if (!confirmSync) return;

      const originalHtml = btnSyncShapefiles.innerHTML;
      btnSyncShapefiles.innerHTML = '<i class="fa-solid fa-arrows-rotate fa-spin"></i> <span>Sincronizando Online...</span>';
      btnSyncShapefiles.classList.add('syncing');

      // Exibe indicador de carregamento
      const loadingEl = document.getElementById('loading-indicator');
      if (loadingEl) {
        loadingEl.style.display = 'flex';
        const span = loadingEl.querySelector('span');
        if (span) span.textContent = 'Reprocessando Shapefiles e sincronizando com o Geoportal Online...';
      }

      try {
        const response = await fetch('/api/sync-shapefiles', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        });

        if (response.ok) {
          const res = await response.json();
          alert(`Sincronização concluída com sucesso!\n\n${res.message || 'Os dados foram reprocessados e enviados para o Geoportal Online.'}\n\nO Geoportal Online estará atualizado no link:\nhttps://mario-campos-mg.github.io/Geoportal-Mario-Campos/`);
          // Recarrega todos os dados cartográficos dinamicamente no mapa
          await loadAllData();
        } else {
          // Servidor estático (como GitHub Pages) ou erro de execução local
          alert(
            "A sincronização direta a partir dos arquivos Shapefile locais requer a execução local pelo script INICIAR_GEOPORTAL.bat no seu computador.\n\n" +
            "Se você está utilizando a versão online ou se o servidor local estiver offline, execute o arquivo ATUALIZAR_SHAPEFILES.bat na pasta do sistema para reprocessar e publicar online."
          );
        }
      } catch (err) {
        alert(
          "Não foi possível conectar ao serviço de sincronização local.\n\n" +
          "Certifique-se de que o Geoportal foi iniciado com o script INICIAR_GEOPORTAL.bat. Você também pode atualizar diretamente dando duplo clique em ATUALIZAR_SHAPEFILES.bat na pasta do projeto."
        );
      } finally {
        btnSyncShapefiles.innerHTML = originalHtml;
        btnSyncShapefiles.classList.remove('syncing');
        if (loadingEl) loadingEl.style.display = 'none';
      }
    });
  }
}

/* ==========================================================
   14. BOLETIM DE INFORMAÇÕES CADASTRARIAIS (BIC) / IMPRESSÃO OFICIAL
   ========================================================== */

/**
 * Converte qualquer representação de ponto para objeto L.LatLng válido
 */
function toLatLng(pt) {
  if (!pt) return null;
  if (pt instanceof L.LatLng) return pt;
  if (typeof pt.lat === 'number' && typeof pt.lng === 'number') {
    return L.latLng(pt.lat, pt.lng);
  }
  return null;
}

/**
 * Calcula o perímetro de uma geometria GeoJSON em metros
 */
function calculateFeaturePerimeter(geom) {
  if (!geom || !geom.coordinates) return 0;
  let ring = [];
  if (geom.type === 'Polygon' && geom.coordinates && geom.coordinates[0]) {
    ring = geom.coordinates[0];
  } else if (geom.type === 'MultiPolygon' && geom.coordinates && geom.coordinates[0] && geom.coordinates[0][0]) {
    ring = geom.coordinates[0][0];
  }
  if (!ring || ring.length < 2) return 0;

  let perimeter = 0;
  for (let i = 0; i < ring.length - 1; i++) {
    const p1 = L.latLng(ring[i][1], ring[i][0]);
    const p2 = L.latLng(ring[i + 1][1], ring[i + 1][0]);
    perimeter += p1.distanceTo(p2);
  }
  return perimeter;
}

/**
 * Identifica os lotes confrontantes ao redor do lote selecionado
 */
function findConfrontingLots(targetFeat, maxCount = 6) {
  if (!AppState.data.lotes || !AppState.data.lotes.features) return [];
  const rawTCenter = targetFeat._center || getGeometryBBoxCenter(targetFeat.geometry);
  const tLatLng = toLatLng(rawTCenter);
  if (!tLatLng) return [];

  const targetInsc = targetFeat.properties ? targetFeat.properties.insc_imob : null;
  const targetLote = targetFeat.properties ? targetFeat.properties.lote : null;
  const targetQuadra = targetFeat.properties ? targetFeat.properties.quadra : null;

  const neighbors = [];
  const all = AppState.data.lotes.features;

  for (let i = 0; i < all.length; i++) {
    const f = all[i];
    const p = f.properties || {};

    if (targetInsc && p.insc_imob === targetInsc) continue;
    if (targetLote && targetQuadra && p.lote === targetLote && p.quadra === targetQuadra) continue;

    const rawFCenter = f._center || getGeometryBBoxCenter(f.geometry);
    const fLatLng = toLatLng(rawFCenter);
    if (!fLatLng) continue;

    const dist = tLatLng.distanceTo(fLatLng);
    if (dist > 75) continue;

    const dLat = fLatLng.lat - tLatLng.lat;
    const dLng = fLatLng.lng - tLatLng.lng;
    const deg = (Math.atan2(dLat, dLng) * 180 / Math.PI + 360) % 360;

    let pos = 'Confrontante Lateral';
    if (deg >= 45 && deg < 135) pos = 'Confrontação aos Fundos (Norte)';
    else if (deg >= 135 && deg < 225) pos = 'Confrontação Lateral Direita (Oeste)';
    else if (deg >= 225 && deg < 315) pos = 'Confrontação Frontal / Alinhamento (Sul)';
    else pos = 'Confrontação Lateral Esquerda (Leste)';

    const cleanLote = p.lote ? String(p.lote).replace(/^0+/, '') || String(p.lote) : 'S/N';
    const cleanQ = p.quadra ? String(p.quadra).replace(/^0+/, '') || String(p.quadra) : '-';

    neighbors.push({
      dist,
      lote: cleanLote,
      quadra: cleanQ,
      pos,
      bairro: p.nome_bairro || '',
      sameQuadra: cleanQ === String(targetQuadra).replace(/^0+/, '')
    });
  }

  neighbors.sort((a, b) => a.dist - b.dist);
  return neighbors.slice(0, maxCount);
}

/**
 * Identifica nomes de vias públicas nas proximidades do lote
 */
function findNearbyStreets(targetFeat, maxDist = 80) {
  if (!AppState.data.vias || !AppState.data.vias.features) return [];
  const rawTCenter = targetFeat._center || getGeometryBBoxCenter(targetFeat.geometry);
  const tLatLng = toLatLng(rawTCenter);
  if (!tLatLng) return [];

  const foundNames = new Set();
  const vias = AppState.data.vias.features;

  for (let i = 0; i < vias.length; i++) {
    const v = vias[i];
    const geom = v.geometry;
    if (!geom || !geom.coordinates) continue;

    const name = v.properties ? (v.properties.nome || v.properties.Nome || v.properties.logradouro || v.properties.Name) : null;
    if (!name) continue;

    let isClose = false;
    const coords = geom.type === 'LineString' ? geom.coordinates : (geom.type === 'MultiLineString' ? geom.coordinates.flat() : []);
    for (let j = 0; j < coords.length; j += 2) {
      const pt = coords[j];
      if (pt && typeof pt[0] === 'number') {
        if (tLatLng.distanceTo(L.latLng(pt[1], pt[0])) <= maxDist) {
          isClose = true;
          break;
        }
      }
    }
    if (isClose) {
      foundNames.add(name.trim());
    }
  }
  return Array.from(foundNames);
}

/**
 * Localiza a via pública mais próxima com a qual o lote faz divisa / testada
 */
function findFrontingStreet(targetFeat) {
  const rawCenter = targetFeat._center || getGeometryBBoxCenter(targetFeat.geometry);
  const tLatLng = toLatLng(rawCenter);
  if (!tLatLng) {
    return { point: null, roadName: 'Rua de Acesso Local' };
  }

  let closestPt = null;
  let minDistance = Infinity;
  let closestViaFeature = null;

  if (AppState.data.vias && AppState.data.vias.features) {
    AppState.data.vias.features.forEach(v => {
      const geom = v.geometry;
      if (!geom || !geom.coordinates) return;

      const coords = geom.type === 'LineString'
        ? geom.coordinates
        : (geom.type === 'MultiLineString' ? geom.coordinates.flat() : []);

      for (let i = 0; i < coords.length; i++) {
        const pt = coords[i];
        if (pt && typeof pt[0] === 'number') {
          const latlng = L.latLng(pt[1], pt[0]);
          const d = tLatLng.distanceTo(latlng);
          if (d < minDistance) {
            minDistance = d;
            closestPt = latlng;
            closestViaFeature = v;
          }
        }
      }
    });
  }

  let roadName = null;
  if (closestViaFeature && closestViaFeature.properties) {
    const p = closestViaFeature.properties;
    roadName = p.nome || p.Nome || p.logradouro || p.Name || p.rua || p.Rua;
  }

  const cacheKey = closestPt ? `${closestPt.lat.toFixed(5)},${closestPt.lng.toFixed(5)}` : null;
  if (!roadName && cacheKey && AppState.streetCache && AppState.streetCache[cacheKey]) {
    roadName = AppState.streetCache[cacheKey];
  }

  return {
    point: closestPt || tLatLng,
    distance: minDistance,
    roadName: roadName || 'Rua de Acesso / Divisa Frontal',
    feature: closestViaFeature
  };
}

/**
 * Consulta assíncrona com cache do nome oficial da rua confrontante
 */
function resolveRoadName(targetFeat, frontingInfo) {
  const queryPt = (frontingInfo && frontingInfo.point) ? frontingInfo.point : (toLatLng(targetFeat._center) || AppState.map.getCenter());
  if (!queryPt) return;

  const cacheKey = `${queryPt.lat.toFixed(5)},${queryPt.lng.toFixed(5)}`;
  AppState.streetCache = AppState.streetCache || {};

  if (AppState.streetCache[cacheKey]) {
    updateBicStreetLabels(AppState.streetCache[cacheKey], queryPt);
    return;
  }

  fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${queryPt.lat}&lon=${queryPt.lng}&zoom=18&addressdetails=1`, {
    headers: { 'Accept': 'application/json' }
  })
  .then(res => res.json())
  .then(data => {
    const addr = data ? data.address : null;
    const road = addr ? (addr.road || addr.pedestrian || addr.street || addr.footway || addr.suburb) : null;
    if (road && road.trim()) {
      const cleanRoad = road.trim();
      AppState.streetCache[cacheKey] = cleanRoad;
      updateBicStreetLabels(cleanRoad, queryPt);
    }
  })
  .catch(err => {
    console.warn("Consulta reversa de logradouro:", err);
  });
}

function updateBicStreetLabels(roadName, point) {
  const streetTextEl = document.getElementById('bic-street-name-text');
  if (streetTextEl) {
    streetTextEl.textContent = roadName;
  }
  const sec1StreetEl = document.getElementById('bic-sec1-street-text');
  if (sec1StreetEl) {
    sec1StreetEl.textContent = roadName;
  }
}

/**
 * Abre o modal de emissão e impressão do Boletim de Informações Cadastrais (BIC)
 */
function openPrintCadastreSheet(featInput) {
  try {
    let feat = featInput;
    if (typeof feat === 'string' && feat.trim()) {
      try {
        feat = JSON.parse(decodeURIComponent(feat));
      } catch(e) {
        try { feat = JSON.parse(feat); } catch(err) {}
      }
    }
    if (!feat) {
      feat = AppState.currentLotFeature || window._currentPopupFeature;
    }
    if (!feat && AppState.highlightLayer && AppState.highlightLayer.getLayers().length > 0) {
      feat = AppState.highlightLayer.getLayers()[0].feature;
    }
    if (!feat) {
      alert("Por favor, clique em um lote no mapa antes de solicitar a impressão da ficha cadastral.");
      return;
    }

    const p = feat.properties || {};
    const lote = p.lote ? String(p.lote).replace(/\.$/, '').replace(/^0+/, '') || String(p.lote).replace(/\.$/, '') : '-';
    const quadra = p.quadra ? String(p.quadra).replace(/\.$/, '').replace(/^0+/, '') || String(p.quadra).replace(/\.$/, '') : '-';
    const bairro = p.nome_bairro || (p.bairro_pasta ? p.bairro_pasta.replace(/^\d+_/, '') : 'MÁRIO CAMPOS');
    const cleanInsc = p.insc_imob ? String(p.insc_imob).replace(/\.{2,}/g, '.') : 'Não cadastrada';
    const bColor = getBairroColor(p.bairro_pasta || p.nome_bairro) || '#0284c7';

    const rawCenter = feat._center || getGeometryBBoxCenter(feat.geometry);
    const center = toLatLng(rawCenter) || AppState.map.getCenter();
    feat._center = center;

    // Coordenadas UTM SIRGAS 2000 Zona 23S
    let utmX = '-', utmY = '-';
    try {
      if (window.proj4) {
        const utm = proj4("EPSG:4326", "EPSG:31983", [center.lng, center.lat]);
        utmX = Math.round(utm[0]).toLocaleString('pt-BR');
        utmY = Math.round(utm[1]).toLocaleString('pt-BR');
      }
    } catch (err) {}

    // Cálculo da Área (Cadastrada ou Georreferenciada)
    let areaVal = null;
    if (p.area_m2 && !isNaN(Number(p.area_m2)) && Number(p.area_m2) > 0) {
      areaVal = Number(p.area_m2);
    } else if (feat.geometry) {
      let ring = [];
      if (feat.geometry.type === 'Polygon' && feat.geometry.coordinates) ring = feat.geometry.coordinates[0];
      else if (feat.geometry.type === 'MultiPolygon' && feat.geometry.coordinates && feat.geometry.coordinates[0]) ring = feat.geometry.coordinates[0][0];
      if (ring && ring.length >= 3) {
        const latlngs = ring.map(c => L.latLng(c[1], c[0]));
        areaVal = calculatePolygonArea(latlngs);
      }
    }

    let areaDisplay = areaVal !== null
      ? `${areaVal.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} m²`
      : 'Não calculada';
    if (areaVal && areaVal >= 10000) {
      areaDisplay += ` (${(areaVal / 10000).toFixed(2)} ha)`;
    }

    // Cálculo do Perímetro
    const perimeterVal = calculateFeaturePerimeter(feat.geometry);
    const perimeterDisplay = perimeterVal > 0
      ? `${perimeterVal.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} m`
      : 'Não calculado';

    // Confrontantes
    const confrontantes = findConfrontingLots(feat, 5);
    let confrontantesHtml = '';
    if (confrontantes.length > 0) {
      confrontantes.forEach(c => {
        confrontantesHtml += `
          <li class="bic-confrontante-item">
            <span class="conf-badge">${c.pos}</span>
            <span class="conf-lot"><b>Lote ${c.lote}</b> &bull; Quadra ${c.quadra}</span>
            <span class="conf-dist">${Math.round(c.dist)}m</span>
          </li>
        `;
      });
    } else {
      confrontantesHtml = '<li class="bic-empty-msg">Nenhum lote confrontante vizinho registrado na base imediata.</li>';
    }

    // Identificação da Rua de Divisa
    const frontingInfo = findFrontingStreet(feat);

    // Vias de Confrontação
    const nearbyStreets = findNearbyStreets(feat, 75).filter(s => s !== frontingInfo.roadName);
    let viasHtml = `
      <div class="bic-via-tag primary" id="bic-main-street-tag">
        <i class="fa-solid fa-road"></i> <b>Rua de Divisa / Frente:</b> <span id="bic-street-name-text">${frontingInfo.roadName}</span>
      </div>
    `;
    if (nearbyStreets.length > 0) {
      viasHtml += nearbyStreets.map(st => `<div class="bic-via-tag"><i class="fa-solid fa-road"></i> ${st}</div>`).join('');
    }

    // Código de Autenticação / Protocolo Oficial
    const now = new Date();
    const year = now.getFullYear();
    const hexHash = Math.abs((center.lat * 1000000 + center.lng * 1000000 + Date.now()) % 0xFFFFFFF).toString(16).toUpperCase().padStart(8, '0');
    const authCode = `BIC-MC-${year}-${hexHash.substring(0, 4)}-${hexHash.substring(4)}`;
    const issueDateTime = now.toLocaleDateString('pt-BR') + ' às ' + now.toLocaleTimeString('pt-BR');
    const issueDate = now.toLocaleDateString('pt-BR');

    // Montagem da Folha A4 Oficial
    const sheetContainer = document.getElementById('cadastre-sheet-printable');
    if (!sheetContainer) return;

    sheetContainer.innerHTML = `
      <div class="bic-container">
        <!-- CABEÇALHO INSTITUCIONAL -->
        <div class="bic-header">
          <div class="bic-header-left">
            <img src="assets/logo_prefeitura.png" alt="Prefeitura Municipal de Mário Campos" class="bic-logo">
            <div class="bic-header-text">
              <div class="bic-gov">ESTADO DE MINAS GERAIS</div>
              <div class="bic-pref">PREFEITURA MUNICIPAL DE MÁRIO CAMPOS</div>
              <div class="bic-dept">DIVISÃO DE TRIBUTAÇÃO, FISCALIZAÇÃO E CADASTRO TÉCNICO IMOBILIÁRIO (CTI)</div>
            </div>
          </div>
          <div class="bic-header-meta">
            <div class="bic-doc-title">BOLETIM DE INFORMAÇÕES CADASTRARIAIS (BIC)</div>
            <div class="bic-doc-sub">ESPELHO CADASTRAL E CERTIDÃO DE DADOS DO IMÓVEL</div>
            <div class="bic-protocol-box">
              <div class="bic-proto-item">
                <span class="lbl">Controle / Chave:</span>
                <span class="val mono">${authCode}</span>
              </div>
              <div class="bic-proto-item">
                <span class="lbl">Data de Emissão:</span>
                <span class="val">${issueDateTime}</span>
              </div>
              <div class="bic-proto-item">
                <span class="lbl">Situação do Cadastro:</span>
                <span class="val badge-status">${p.situacao || 'CADASTRADO / REGULAR'}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- SEÇÃO 1: IDENTIFICAÇÃO CADASTRAL -->
        <div class="bic-section">
          <div class="bic-section-title">
            <i class="fa-solid fa-id-card"></i> 1. IDENTIFICAÇÃO CADASTRAL DO IMÓVEL
          </div>
          <div class="bic-grid-3">
            <div class="bic-field highlight-box span-2">
              <span class="bic-field-label">INSCRIÇÃO IMOBILIÁRIA (CÓDIGO CADASTRAL)</span>
              <span class="bic-field-val mono-highlight">${cleanInsc}</span>
            </div>
            <div class="bic-field">
              <span class="bic-field-label">BAIRRO / LOTEAMENTO</span>
              <span class="bic-field-val bold">${bairro}</span>
            </div>
            <div class="bic-field">
              <span class="bic-field-label">DISTRITO</span>
              <span class="bic-field-val">${p.distrito || '001 - SEDE'}</span>
            </div>
            <div class="bic-field">
              <span class="bic-field-label">CÓDIGO DO BAIRRO</span>
              <span class="bic-field-val">${p.bairro_cod || '-'}</span>
            </div>
            <div class="bic-field">
              <span class="bic-field-label">QUADRA</span>
              <span class="bic-field-val bold">${quadra}</span>
            </div>
            <div class="bic-field">
              <span class="bic-field-label">LOTE</span>
              <span class="bic-field-val bold" style="color:#0284c7;font-size:0.95rem;">${lote}</span>
            </div>
            <div class="bic-field">
              <span class="bic-field-label">UNIDADE</span>
              <span class="bic-field-val">${p.unidade || '0001'}</span>
            </div>
            <div class="bic-field">
              <span class="bic-field-label">NÚMERO PREDIAL</span>
              <span class="bic-field-val">${p.numero_predial || 'Não cadastrado'}</span>
            </div>
            <div class="bic-field">
              <span class="bic-field-label">MATRÍCULA (CRI)</span>
              <span class="bic-field-val">${p.matricula || 'Não informada'}</span>
            </div>
            <div class="bic-field span-2">
              <span class="bic-field-label">TITULAR / RESPONSÁVEL DECLARADO</span>
              <span class="bic-field-val bold">${p.titular || 'PREFEITURA MUNICIPAL / NÃO DECLARADO'}</span>
            </div>
            <div class="bic-field span-2" style="background:#f0f9ff;border-color:#bae6fd;">
              <span class="bic-field-label" style="color:#0369a1;"><i class="fa-solid fa-road"></i> RUA / LOGRADOURO DE DIVISA (FRENTE)</span>
              <span class="bic-field-val bold" style="color:#0369a1;" id="bic-sec1-street-text">${frontingInfo.roadName}</span>
            </div>
            <div class="bic-field">
              <span class="bic-field-label">ZONEAMENTO URBANO</span>
              <span class="bic-field-val">${p.zoneamento || 'ZONA PREDOMINANTEMENTE RESIDENCIAL'}</span>
            </div>
          </div>
        </div>

        <!-- SEÇÃO 2: DIMENSÕES & COORDENADAS OFICIAIS -->
        <div class="bic-section">
          <div class="bic-section-title">
            <i class="fa-solid fa-ruler-combined"></i> 2. DIMENSÕES FÍSICAS & COORDENADAS GEODÉSICAS (SIRGAS 2000)
          </div>
          <div class="bic-grid-4">
            <div class="bic-field metric-box">
              <span class="bic-field-label">ÁREA DO TERRENO</span>
              <span class="bic-field-val metric-val">${areaDisplay}</span>
            </div>
            <div class="bic-field metric-box">
              <span class="bic-field-label">PERÍMETRO CALCULADO</span>
              <span class="bic-field-val metric-val">${perimeterDisplay}</span>
            </div>
            <div class="bic-field">
              <span class="bic-field-label">COORD. UTM 23S (ESTE / X)</span>
              <span class="bic-field-val mono">${utmX} m</span>
            </div>
            <div class="bic-field">
              <span class="bic-field-label">COORD. UTM 23S (NORTE / Y)</span>
              <span class="bic-field-val mono">${utmY} m</span>
            </div>
            <div class="bic-field full-row" style="background:#f8fafc;padding:4px 8px;font-size:0.67rem;color:#475569;">
              <span><b>Datum Oficial:</b> SIRGAS 2000 (EPSG:31983) &bull; <b>Coordenadas Geográficas (WGS84):</b> Lat: ${center.lat.toFixed(6)}° | Lng: ${center.lng.toFixed(6)}° &bull; <b>Projeção UTM:</b> Fuso 23S</span>
            </div>
          </div>
        </div>

        <!-- SEÇÃO 3: CONFRONTAÇÕES E ACESSOS -->
        <div class="bic-section">
          <div class="bic-section-title">
            <i class="fa-solid fa-arrows-to-dot"></i> 3. CONFRONTAÇÕES CADASTRARIAIS E LOGRADOUROS CONFRONTANTES
          </div>
          <div class="bic-confrontacoes-grid">
            <div class="bic-confrontacao-col">
              <div class="bic-subhead"><i class="fa-solid fa-border-all"></i> Lotes Confrontantes Identificados:</div>
              <ul class="bic-confrontantes-list">
                ${confrontantesHtml}
              </ul>
            </div>
            <div class="bic-confrontacao-col">
              <div class="bic-subhead"><i class="fa-solid fa-road"></i> Vias Públicas e Acessos Imediatos:</div>
              <div class="bic-vias-info">
                ${viasHtml}
              </div>
            </div>
          </div>
        </div>

        <!-- SEÇÃO 4: PLANTA DE SITUAÇÃO CADASTRAL -->
        <div class="bic-section" style="margin-bottom:4px;">
          <div class="bic-section-title" style="display:flex;justify-content:space-between;align-items:center;">
            <span><i class="fa-solid fa-map-location-dot"></i> 4. PLANTA DE SITUAÇÃO CADASTRAL E LOCALIZAÇÃO ESPACIAL</span>
            <span style="font-size:0.6rem;font-weight:600;color:#64748b;text-transform:none;">Lote Selecionado Centralizado &bull; Lotes do Bairro &bull; Confrontações Imediatas</span>
          </div>
          <div class="bic-map-wrapper">
            <div id="print-cadastre-map" class="bic-map-container"></div>

            <!-- BADGE DO LOTE E BAIRRO -->
            <div class="bic-map-bairro-badge">
              <i class="fa-solid fa-location-dot"></i> <span><b>Lote:</b> ${lote} &bull; <b>Quadra:</b> ${quadra} &bull; <b>Bairro:</b> ${bairro}</span>
            </div>

            <!-- INDICADOR DO NORTE -->
            <div class="bic-map-compass" title="Norte Geográfico">
              <div class="compass-n">N</div>
              <div class="compass-arrow"></div>
            </div>

            <!-- LEGENDA INTEGRADA AO MAPA -->
            <div class="bic-map-legend">
              <div class="legend-item"><span class="legend-swatch lot-target"></span> <b>Lote Objeto (Destaque)</b></div>
              <div class="legend-item"><span class="legend-swatch lot-neighbor"></span> <b>Lotes do Bairro (Cinza)</b></div>
              <div class="legend-item"><span class="legend-swatch street-axis"></span> <b>Eixos Viários</b></div>
              <div class="legend-item"><span class="legend-swatch quadra-circle">${quadra !== '-' ? quadra : 'Q'}</span> <b>Quadra</b></div>
            </div>
          </div>
        </div>

        <!-- SEÇÃO 5: VALIDAÇÃO LEGAL E ASSINATURA -->
        <div class="bic-footer">
          <div class="bic-footer-legal">
            <b>Nota de Validade Legal e Cadastral:</b>
            Documento emitido eletronicamente através do Geoportal Oficial do Município de Mário Campos - MG. As informações aqui consolidadas refletem fielmente a base de dados cartográfica e do Cadastro Técnico Imobiliário Municipal. Válido para simples conferência, instrução de processos administrativos e comprovação cadastral física.
            <div class="bic-validation-row">
              <span><b>Chave de Validação Digital:</b> <span class="mono" style="font-family:'JetBrains Mono',monospace;color:#0284c7;font-weight:700;">${authCode}</span></span>
              <span><b>Data de Consulta:</b> ${issueDate}</span>
            </div>
          </div>
          <div class="bic-signature-box">
            <div class="bic-qr-placeholder">
              <svg viewBox="0 0 100 100" class="bic-qr-svg">
                <rect width="100" height="100" fill="#ffffff"/>
                <rect x="10" y="10" width="24" height="24" fill="#0f172a"/>
                <rect x="14" y="14" width="16" height="16" fill="#ffffff"/>
                <rect x="18" y="18" width="8" height="8" fill="#0284c7"/>
                
                <rect x="66" y="10" width="24" height="24" fill="#0f172a"/>
                <rect x="70" y="14" width="16" height="16" fill="#ffffff"/>
                <rect x="74" y="18" width="8" height="8" fill="#0284c7"/>

                <rect x="10" y="66" width="24" height="24" fill="#0f172a"/>
                <rect x="14" y="70" width="16" height="16" fill="#ffffff"/>
                <rect x="18" y="74" width="8" height="8" fill="#0284c7"/>

                <rect x="42" y="12" width="6" height="6" fill="#0f172a"/>
                <rect x="52" y="12" width="6" height="6" fill="#0f172a"/>
                <rect x="42" y="24" width="6" height="6" fill="#0f172a"/>
                <rect x="52" y="24" width="6" height="6" fill="#0284c7"/>
                <rect x="42" y="42" width="16" height="16" fill="#0284c7"/>
                <rect x="46" y="46" width="8" height="8" fill="#ffffff"/>
                <rect x="12" y="44" width="6" height="6" fill="#0f172a"/>
                <rect x="24" y="44" width="6" height="6" fill="#0f172a"/>
                <rect x="66" y="44" width="6" height="6" fill="#0f172a"/>
                <rect x="78" y="44" width="6" height="6" fill="#0f172a"/>
                <rect x="66" y="56" width="6" height="6" fill="#0284c7"/>
                <rect x="78" y="56" width="6" height="6" fill="#0f172a"/>
                <rect x="42" y="66" width="6" height="6" fill="#0f172a"/>
                <rect x="52" y="76" width="6" height="6" fill="#0284c7"/>
                <rect x="66" y="76" width="6" height="6" fill="#0f172a"/>
                <rect x="76" y="66" width="6" height="6" fill="#0f172a"/>
                <rect x="84" y="84" width="6" height="6" fill="#0284c7"/>
              </svg>
              <span class="qr-label">AUTENTICAÇÃO</span>
            </div>
            <div class="bic-signature-line">
              <div class="sig-line"></div>
              <div class="sig-name">ASSINATURA / CARIMBO</div>
            </div>
          </div>
        </div>

        <!-- RODAPÉ DA PÁGINA -->
        <div class="bic-page-footer">
          <span>Prefeitura Municipal de Mário Campos &bull; CNPJ: 01.613.111/0001-80 &bull; Praça da Matriz, Centro &bull; Geoportal CTI 2026</span>
          <span>Documento Oficial &bull; Página 1 de 1</span>
        </div>
      </div>
    `;

    // Exibe o modal
    const modal = document.getElementById('cadastre-print-modal');
    if (modal) modal.style.display = 'flex';

    // Rola o container para o topo
    const scrollArea = document.getElementById('print-modal-scroll');
    if (scrollArea) scrollArea.scrollTop = 0;

    // Configuração do mapa de impressão: Google Maps Cartográfico e Focar no Lote como padrões iniciais
    AppState.printState = AppState.printState || {};
    AppState.printState.basemapType = 'carto';
    AppState.printState.viewMode = 'lot';

    const btnCarto = document.getElementById('btn-print-basemap-carto');
    const btnSat = document.getElementById('btn-print-basemap-sat');
    if (btnCarto) btnCarto.classList.add('active');
    if (btnSat) btnSat.classList.remove('active');

    const btnViewBairro = document.getElementById('btn-print-view-bairro');
    const btnViewLot = document.getElementById('btn-print-view-lot');
    if (btnViewLot) btnViewLot.classList.add('active');
    if (btnViewBairro) btnViewBairro.classList.remove('active');

    // Renderiza o mapa da planta de situação com todos os lotes do bairro e o lote centralizado
    renderPrintCadastreMap(feat, frontingInfo);

    // Consulta assíncrona do logradouro oficial de divisa
    resolveRoadName(feat, frontingInfo);
  } catch (err) {
    console.error("Erro ao emitir Ficha Cadastral (BIC):", err);
    alert("Erro ao emitir Ficha Cadastral: " + err.message);
  }
}

/**
 * Valida se a coordenada geográfica está dentro do município de Mário Campos
 */
function isValidMarioCamposLatLng(lat, lng) {
  return lat >= -20.15 && lat <= -20.00 && lng >= -44.25 && lng <= -44.10;
}

/**
 * Renderiza o mapa cartográfico oficial na folha A4 com todos os lotes do bairro em cinza,
 * numeração direta sem etiqueta, e o lote selecionado centralizado e destacado.
 */
function renderPrintCadastreMap(targetFeat, frontingInfo) {
  try {
    const container = document.getElementById('print-cadastre-map');
    if (!container) return;

    if (AppState.printState && AppState.printState.map) {
      try {
        AppState.printState.map.remove();
      } catch(e) {}
      AppState.printState.map = null;
    }

    const map = L.map(container, {
      zoomControl: false,
      attributionControl: false,
      dragging: true,
      scrollWheelZoom: true,
      doubleClickZoom: true,
      boxZoom: false,
      minZoom: 11,
      maxZoom: 22
    });

    AppState.printState = AppState.printState || {};
    AppState.printState.map = map;
    AppState.printState.currentFeat = targetFeat;
    // O mapa inicial OBRIGATORIAMENTE deve ser o cartográfico do Google Maps com Focar no Lote ativo
    AppState.printState.basemapType = AppState.printState.basemapType || 'carto';
    AppState.printState.viewMode = AppState.printState.viewMode || 'lot';

    const targetProps = targetFeat.properties || {};
    const targetLayer = L.geoJSON(targetFeat);
    const targetBounds = targetLayer.getBounds();
    const tCenter = toLatLng(targetFeat._center) || toLatLng(getGeometryBBoxCenter(targetFeat.geometry));

    const targetInsc = targetProps.insc_imob;
    const targetLote = targetProps.lote;
    const targetQuadra = targetProps.quadra;
    const targetBairroPasta = targetProps.bairro_pasta;
    const targetBairroNome = targetProps.nome_bairro;

    const searchBounds = targetBounds.pad(2.2);

    // 1. Coleta todos os lotes do bairro (e confrontantes adjacentes) para exibição completa
    const neighborhoodLots = [];
    const validCoords = [];

    if (AppState.data.lotes && AppState.data.lotes.features) {
      AppState.data.lotes.features.forEach(f => {
        const p = f.properties || {};
        const isTarget = (targetInsc && p.insc_imob === targetInsc) ||
                         (targetLote && targetQuadra && p.lote === targetLote && p.quadra === targetQuadra);

        const c = toLatLng(f._center) || toLatLng(getGeometryBBoxCenter(f.geometry));
        // Validação rigorosa de coordenadas válidas no município de Mário Campos
        if (!c || !isValidMarioCamposLatLng(c.lat, c.lng)) return;

        const isSameBairro = Boolean(
          (targetBairroPasta && (p.bairro_pasta === targetBairroPasta || p.nome_bairro === targetBairroPasta)) ||
          (targetBairroNome && (p.nome_bairro === targetBairroNome || p.bairro_pasta === targetBairroNome))
        );
        const isNearby = searchBounds.contains(c);

        if (isSameBairro || isNearby) {
          validCoords.push(c);
          if (!isTarget) {
            neighborhoodLots.push(f);
          }
        }
      });
    }

    // 2. Calcula limites simétricos em torno do centro do lote para que TODO o bairro fique visível
    // mantendo o lote rigorosamente centralizado no mapa da folha A4
    let symmetricBairroBounds = targetBounds.pad(3.0);
    if (tCenter && validCoords.length > 0) {
      let maxDLat = 0;
      let maxDLng = 0;
      validCoords.forEach(pt => {
        const dLat = Math.abs(pt.lat - tCenter.lat);
        const dLng = Math.abs(pt.lng - tCenter.lng);
        if (dLat > maxDLat) maxDLat = dLat;
        if (dLng > maxDLng) maxDLng = dLng;
      });
      // Adiciona margem de segurança de 12%
      maxDLat = Math.max(maxDLat * 1.12, 0.0018);
      maxDLng = Math.max(maxDLng * 1.12, 0.0018);
      symmetricBairroBounds = L.latLngBounds(
        [tCenter.lat - maxDLat, tCenter.lng - maxDLng],
        [tCenter.lat + maxDLat, tCenter.lng + maxDLng]
      );
    }

    const focusCenter = tCenter || targetBounds.getCenter();
    const defaultLotScaleZoom = 20; // Escala métrica inicial de 10 m em Mário Campos

    AppState.printState.targetBounds = targetBounds;
    AppState.printState.targetCenter = focusCenter;
    AppState.printState.bairroViewBounds = symmetricBairroBounds;

    // 3. Enquadramento inicial (padrão: Focar no Lote na escala de 10m, ajustável livremente depois)
    if (AppState.printState.viewMode === 'lot') {
      map.setView(focusCenter, defaultLotScaleZoom, { animate: false });
    } else {
      map.fitBounds(symmetricBairroBounds, { padding: [15, 15] });
    }

    // 4. Aplica o basemap selecionado (Inicial: Google Maps Cartográfico, 2ª opção: Google Satélite HD)
    applyPrintBasemap(AppState.printState.basemapType);

    // 5. Renderiza TODOS os lotes do bairro na cor CINZA com numeração mantida SEM ETIQUETA (apenas o número)
    if (neighborhoodLots.length > 0) {
      L.geoJSON({
        type: 'FeatureCollection',
        features: neighborhoodLots
      }, {
        interactive: false,
        style: {
          color: '#475569',        // Contorno cinza ardósia
          weight: 1.2,
          opacity: 0.85,
          fillColor: '#94a3b8',    // Preenchimento cinza translúcido
          fillOpacity: 0.40
        }
      }).addTo(map);

      // Identificação do número de cada lote: SEM ETIQUETA / SEM BORDA, APENAS O NÚMERO
      neighborhoodLots.forEach(f => {
        const p = f.properties || {};
        const c = toLatLng(f._center) || toLatLng(getGeometryBBoxCenter(f.geometry));
        if (c && p.lote) {
          const cleanL = String(p.lote).replace(/\.$/, '').replace(/^0+/, '') || String(p.lote).replace(/\.$/, '');
          L.marker(c, {
            interactive: false,
            icon: L.divIcon({
              className: 'bic-lot-divicon',
              html: `<span class="bic-lot-num-clean">${cleanL}</span>`,
              iconSize: [0, 0],
              iconAnchor: [0, 0]
            })
          }).addTo(map);
        }
      });
    }

    // 6. Renderiza os eixos de ruas / vias em toda a área visível do bairro
    if (AppState.data.vias && AppState.data.vias.features) {
      AppState.data.vias.features.forEach(v => {
        const c = toLatLng(getGeometryBBoxCenter(v.geometry));
        if (c && symmetricBairroBounds.pad(0.08).contains(c)) {
          L.geoJSON(v, {
            interactive: false,
            style: {
              color: '#0284c7',
              weight: 2.8,
              opacity: 0.85,
              dashArray: '6, 5'
            }
          }).addTo(map);
        }
      });
    }

    // 7. Centróides de quadras do bairro
    if (AppState.data.quadras && AppState.data.quadras.features) {
      AppState.data.quadras.features.forEach(q => {
        const qc = toLatLng(q._center) || toLatLng(getGeometryBBoxCenter(q.geometry));
        if (qc && symmetricBairroBounds.pad(0.08).contains(qc)) {
          const qNum = q.properties ? (q.properties.QUADRA || q.properties.quadra) : null;
          if (qNum) {
            const cleanQ = String(qNum).replace(/^0+/, '') || String(qNum);
            L.marker(qc, {
              interactive: false,
              icon: L.divIcon({
                className: 'cadastral-div-icon',
                html: `<div class="quadra-centroid-circle" style="transform:translate(-50%,-50%);">${cleanQ}</div>`,
                iconSize: [0, 0],
                iconAnchor: [0, 0]
              })
            }).addTo(map);
          }
        }
      });
    }

    // 8. LOTE PRINCIPAL CENTRALIZADO COM DESTAQUE COLORIDO
    // 8.1. Halo de contraste branco
    L.geoJSON(targetFeat, {
      interactive: false,
      style: {
        color: '#ffffff',
        weight: 8,
        opacity: 0.95,
        fill: false
      }
    }).addTo(map);

    // 8.2. Polígono principal do lote em destaque colorido (borda vermelho vivo e preenchimento amarelo solar vívido)
    L.geoJSON(targetFeat, {
      interactive: false,
      style: {
        color: '#dc2626',
        weight: 3.5,
        opacity: 1,
        fillColor: '#fef08a',
        fillOpacity: 0.85
      }
    }).addTo(map);

    // 8.3. Número do lote selecionado destacado no centro do lote (sem a palavra "LOTE" e sem o pin flutuante)
    if (tCenter) {
      const targetLoteNum = targetProps.lote
        ? (String(targetProps.lote).replace(/\.$/, '').replace(/^0+/, '') || String(targetProps.lote).replace(/\.$/, ''))
        : '';
      L.marker(tCenter, {
        interactive: false,
        icon: L.divIcon({
          className: 'bic-target-num-wrapper',
          html: `<div class="bic-target-num-badge">${targetLoteNum}</div>`,
          iconSize: [0, 0],
          iconAnchor: [0, 0]
        })
      }).addTo(map);
    }

    // Escala métrica no canto inferior esquerdo
    L.control.scale({ metric: true, imperial: false, position: 'bottomleft' }).addTo(map);

    // Se o usuário ajustar manualmente o zoom/posição antes da estabilização inicial, preserva a escolha dele
    let userAdjustedInitialView = false;
    const markUserAdjusted = () => { userAdjustedInitialView = true; };
    map.once('zoomstart', markUserAdjusted);
    map.once('dragstart', markUserAdjusted);

    // Garante enquadramento inicial após renderização do modal (apenas se o usuário não alterou a escala)
    setTimeout(() => {
      if (map && AppState.printState && AppState.printState.map === map) {
        map.off('zoomstart', markUserAdjusted);
        map.off('dragstart', markUserAdjusted);
        if (userAdjustedInitialView) {
          const curCenter = map.getCenter();
          const curZoom = map.getZoom();
          map.invalidateSize({ animate: false, pan: false });
          map.setView(curCenter, curZoom, { animate: false });
        } else {
          map.invalidateSize({ animate: false, pan: false });
          if (AppState.printState.viewMode === 'lot') {
            map.setView(focusCenter, defaultLotScaleZoom, { animate: false });
          } else {
            map.fitBounds(symmetricBairroBounds, { padding: [15, 15] });
          }
        }
      }
    }, 250);
  } catch (err) {
    console.error("Erro ao renderizar mapa da Ficha Cadastral:", err);
  }
}

/**
 * Alterna o enquadramento entre 'bairro' (todos os lotes do bairro) e 'lot' (focar no lote selecionado)
 */
function switchPrintMapView(viewMode) {
  if (!AppState.printState || !AppState.printState.map) return;
  AppState.printState.viewMode = viewMode;

  const btnBairro = document.getElementById('btn-print-view-bairro');
  const btnLot = document.getElementById('btn-print-view-lot');
  if (btnBairro) btnBairro.classList.toggle('active', viewMode === 'bairro');
  if (btnLot) btnLot.classList.toggle('active', viewMode === 'lot');

  const map = AppState.printState.map;
  if (viewMode === 'lot') {
    const focusCenter = AppState.printState.targetCenter || (AppState.printState.targetBounds ? AppState.printState.targetBounds.getCenter() : null);
    if (focusCenter) {
      map.setView(focusCenter, 20);
    }
  } else if (AppState.printState.bairroViewBounds) {
    map.fitBounds(AppState.printState.bairroViewBounds, { padding: [15, 15] });
  }
}

/**
 * Alterna entre Google Maps Cartográfico e Google Satélite HD para a impressão
 */
function switchPrintBasemap(type) {
  if (!AppState.printState) AppState.printState = {};
  AppState.printState.basemapType = type;

  const btnCarto = document.getElementById('btn-print-basemap-carto');
  const btnSat = document.getElementById('btn-print-basemap-sat');

  if (btnCarto) btnCarto.classList.toggle('active', type === 'carto');
  if (btnSat) btnSat.classList.toggle('active', type === 'sat');

  applyPrintBasemap(type);
}

/**
 * Aplica o tile layer correspondente no mapa de impressão
 * Opção 1 (Padrão Inicial): Google Maps Cartográfico Oficial
 * Opção 2: Google Maps Satélite HD Híbrido
 */
function applyPrintBasemap(type) {
  if (!AppState.printState || !AppState.printState.map) return;
  const map = AppState.printState.map;

  if (AppState.printState.basemapLayer) {
    try { map.removeLayer(AppState.printState.basemapLayer); } catch(e) {}
    AppState.printState.basemapLayer = null;
  }

  if (type === 'sat') {
    // Opção 2: Google Maps Satélite HD Híbrido (Imagens orbitais com sobreposição de vias e rótulos)
    AppState.printState.basemapLayer = L.tileLayer('https://mt{s}.google.com/vt/lyrs=y&x={x}&y={y}&z={z}', {
      subdomains: '0123',
      maxNativeZoom: 20,
      maxZoom: 22,
      attribution: '&copy; Google'
    }).addTo(map);
  } else {
    // Opção 1 (Padrão Inicial): Google Maps Cartográfico Oficial (Ruas, arruamento, numeração e cartografia)
    AppState.printState.basemapLayer = L.tileLayer('https://mt{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
      subdomains: '0123',
      maxNativeZoom: 20,
      maxZoom: 22,
      attribution: '&copy; Google Maps'
    }).addTo(map);
  }
}

/**
 * Dispara a impressão nativa ou exportação para PDF
 * Garantindo que a folha seja impressa exatamente conforme demonstrada em tela
 */
function printCadastreDocument() {
  const modal = document.getElementById('cadastre-print-modal');
  if (!modal) return;

  // Garante que o scroll da área de visualização esteja no topo
  const scrollArea = document.getElementById('print-modal-scroll');
  if (scrollArea) {
    scrollArea.scrollTop = 0;
    scrollArea.scrollLeft = 0;
  }

  // Sincroniza dimensões do mapa Leaflet preservando exatamente a escala (zoom) e o centro definidos pelo usuário
  if (AppState.printState && AppState.printState.map) {
    const printMap = AppState.printState.map;
    const currentCenter = printMap.getCenter();
    const currentZoom = printMap.getZoom();
    printMap.invalidateSize({ animate: false, pan: false });
    printMap.setView(currentCenter, currentZoom, { animate: false });
  }

  // Pequeno timeout para o navegador renderizar todas as camadas e estilos antes de abrir a janela de impressão
  setTimeout(() => {
    window.print();
  }, 200);
}

/**
 * Acionador unificado de impressão em qualquer parte do sistema
 */
function handleGlobalPrint() {
  const modal = document.getElementById('cadastre-print-modal');
  if (modal && modal.style.display !== 'none' && modal.style.display !== '') {
    printCadastreDocument();
    return;
  }
  if (AppState.currentLotFeature || (AppState.highlightLayer && AppState.highlightLayer.getLayers().length > 0)) {
    openPrintCadastreSheet();
    return;
  }
  alert("Para emitir o BIC impresso, selecione primeiro um lote no mapa ou realize uma pesquisa de imóvel.");
}

/**
 * Fecha o modal de impressão
 */
function closeCadastrePrintModal() {
  const modal = document.getElementById('cadastre-print-modal');
  if (modal) modal.style.display = 'none';
  if (AppState.printState && AppState.printState.map) {
    try {
      AppState.printState.map.remove();
    } catch(e) {}
    AppState.printState.map = null;
  }
}

// Fechamento com a tecla Esc
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const modal = document.getElementById('cadastre-print-modal');
    if (modal && modal.style.display === 'flex') {
      closeCadastrePrintModal();
    }
  }
});

// Vincula funções ao objeto global window
window.openPrintCadastreSheet = openPrintCadastreSheet;
window.closeCadastrePrintModal = closeCadastrePrintModal;
window.switchPrintBasemap = switchPrintBasemap;
window.switchPrintMapView = switchPrintMapView;
window.printCadastreDocument = printCadastreDocument;
window.handleGlobalPrint = handleGlobalPrint;


