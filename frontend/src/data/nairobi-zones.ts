export interface ZoneData {
  zoneId: string
  name: string
  lrPrefix: string
  center: [number, number]
  color: string
  polygon: [number, number][]
}

export const NAIROBI_CENTER: [number, number] = [-1.2863, 36.8172]

export const NAIROBI_BOUNDS: [[number, number], [number, number]] = [
  [-1.45, 36.64],
  [-1.16, 37.10],
]

export const nairobiZones: ZoneData[] = [
  {
    zoneId: 'Zone 1',
    name: 'CBD (Central Business District)',
    lrPrefix: '209/4401',
    center: [-1.2833, 36.8228],
    color: '#ef4444',
    polygon: [
      [-1.2765, 36.8120], [-1.2760, 36.8280], [-1.2850, 36.8320],
      [-1.2920, 36.8280], [-1.2920, 36.8130], [-1.2850, 36.8100],
    ],
  },
  {
    zoneId: 'Zone 2',
    name: 'Industrial Area',
    lrPrefix: '209/330/5',
    center: [-1.3050, 36.8500],
    color: '#78716c',
    polygon: [
      [-1.2920, 36.8320], [-1.2920, 36.8600], [-1.3200, 36.8700],
      [-1.3250, 36.8400], [-1.3100, 36.8280],
    ],
  },
  {
    zoneId: 'Zone 3',
    name: 'Parklands, Westlands, City Park',
    lrPrefix: '1870/IX/68',
    center: [-1.2650, 36.8100],
    color: '#3b82f6',
    polygon: [
      [-1.2550, 36.7950], [-1.2500, 36.8150], [-1.2600, 36.8250],
      [-1.2765, 36.8120], [-1.2750, 36.7950],
    ],
  },
  {
    zoneId: 'Zone 4',
    name: 'Kilimani, Kileleshwa, Riverside',
    lrPrefix: '1/450',
    center: [-1.2900, 36.7850],
    color: '#10b981',
    polygon: [
      [-1.2750, 36.7750], [-1.2750, 36.7950], [-1.2850, 36.8100],
      [-1.2920, 36.8130], [-1.3050, 36.7950], [-1.2980, 36.7700],
    ],
  },
  {
    zoneId: 'Zone 5',
    name: 'Lavington, Loresho, Kyuna',
    lrPrefix: '3734/101',
    center: [-1.2750, 36.7600],
    color: '#22c55e',
    polygon: [
      [-1.2550, 36.7400], [-1.2550, 36.7750], [-1.2750, 36.7750],
      [-1.2980, 36.7700], [-1.2900, 36.7400],
    ],
  },
  {
    zoneId: 'Zone 6',
    name: 'Muthaiga',
    lrPrefix: '1144/2',
    center: [-1.2500, 36.8350],
    color: '#14b8a6',
    polygon: [
      [-1.2400, 36.8200], [-1.2380, 36.8450], [-1.2550, 36.8500],
      [-1.2600, 36.8250], [-1.2500, 36.8150],
    ],
  },
  {
    zoneId: 'Zone 7',
    name: 'Upper Hill',
    lrPrefix: '209/10345',
    center: [-1.2980, 36.8150],
    color: '#6366f1',
    polygon: [
      [-1.2920, 36.8050], [-1.2920, 36.8200], [-1.3050, 36.8250],
      [-1.3080, 36.8100], [-1.3000, 36.8020],
    ],
  },
  {
    zoneId: 'Zone 8',
    name: 'Community, Ngara',
    lrPrefix: '209/2489',
    center: [-1.2730, 36.8300],
    color: '#f59e0b',
    polygon: [
      [-1.2650, 36.8250], [-1.2650, 36.8400], [-1.2765, 36.8400],
      [-1.2765, 36.8250],
    ],
  },
  {
    zoneId: 'Zone 9',
    name: 'Pangani, Eastleigh',
    lrPrefix: '209/13539',
    center: [-1.2680, 36.8500],
    color: '#f97316',
    polygon: [
      [-1.2550, 36.8450], [-1.2550, 36.8650], [-1.2760, 36.8650],
      [-1.2760, 36.8400], [-1.2650, 36.8400],
    ],
  },
  {
    zoneId: 'Zone 10',
    name: 'Madaraka, South C',
    lrPrefix: '209/11234',
    center: [-1.3100, 36.8250],
    color: '#8b5cf6',
    polygon: [
      [-1.3050, 36.8100], [-1.3050, 36.8280], [-1.3100, 36.8280],
      [-1.3250, 36.8400], [-1.3300, 36.8200], [-1.3200, 36.8050],
    ],
  },
  {
    zoneId: 'Zone 11',
    name: 'South B, Nairobi West',
    lrPrefix: '209/8245',
    center: [-1.3150, 36.8350],
    color: '#ec4899',
    polygon: [
      [-1.3100, 36.8280], [-1.3100, 36.8500], [-1.3300, 36.8500],
      [-1.3300, 36.8300], [-1.3250, 36.8280],
    ],
  },
  {
    zoneId: 'Zone 12',
    name: 'Karen, Langata',
    lrPrefix: '1160/20',
    center: [-1.3350, 36.7200],
    color: '#65a30d',
    polygon: [
      [-1.3100, 36.6900], [-1.3050, 36.7500], [-1.3200, 36.8050],
      [-1.3500, 36.8000], [-1.3700, 36.7500], [-1.3600, 36.6900],
    ],
  },
  {
    zoneId: 'Zone 13',
    name: 'Embakasi, Dandora',
    lrPrefix: 'Block 82/123',
    center: [-1.3000, 36.8900],
    color: '#d946ef',
    polygon: [
      [-1.2800, 36.8700], [-1.2800, 36.9100], [-1.3200, 36.9200],
      [-1.3300, 36.8800], [-1.3200, 36.8700],
    ],
  },
  {
    zoneId: 'Zone 14',
    name: 'Kasarani, Roysambu, Zimmerman',
    lrPrefix: 'Block 110/56',
    center: [-1.2200, 36.8900],
    color: '#0ea5e9',
    polygon: [
      [-1.2000, 36.8600], [-1.1950, 36.9100], [-1.2400, 36.9200],
      [-1.2500, 36.8700], [-1.2300, 36.8550],
    ],
  },
  {
    zoneId: 'Zone 15',
    name: 'Dagoretti, Riruta',
    lrPrefix: 'Block 105/98',
    center: [-1.3050, 36.7300],
    color: '#a3e635',
    polygon: [
      [-1.2900, 36.7100], [-1.2900, 36.7400], [-1.3100, 36.7500],
      [-1.3100, 36.6900], [-1.2950, 36.7000],
    ],
  },
  {
    zoneId: 'Zone 16',
    name: 'Kawangware, Kangemi',
    lrPrefix: 'Block 112/41',
    center: [-1.2750, 36.7300],
    color: '#fbbf24',
    polygon: [
      [-1.2600, 36.7100], [-1.2550, 36.7400], [-1.2750, 36.7500],
      [-1.2900, 36.7400], [-1.2900, 36.7100],
    ],
  },
  {
    zoneId: 'Zone 17',
    name: 'Buruburu, Umoja (Phase 1 & 2)',
    lrPrefix: 'Block 75/102',
    center: [-1.2900, 36.8750],
    color: '#fb923c',
    polygon: [
      [-1.2760, 36.8650], [-1.2800, 36.8900], [-1.3000, 36.8900],
      [-1.3000, 36.8650], [-1.2850, 36.8600],
    ],
  },
  {
    zoneId: 'Zone 18',
    name: 'Umoja Innercore, Kayole, Komarock',
    lrPrefix: 'Block 85/334',
    center: [-1.2750, 36.9050],
    color: '#a78bfa',
    polygon: [
      [-1.2600, 36.8900], [-1.2600, 36.9200], [-1.2800, 36.9200],
      [-1.2800, 36.8900],
    ],
  },
  {
    zoneId: 'Zone 19',
    name: 'Githurai, Kahawa',
    lrPrefix: 'Block 120/45',
    center: [-1.2100, 36.9100],
    color: '#2dd4bf',
    polygon: [
      [-1.1950, 36.9100], [-1.1950, 36.9400], [-1.2200, 36.9400],
      [-1.2400, 36.9200],
    ],
  },
  {
    zoneId: 'Zone 20',
    name: 'Special/Strategic (Public Spaces)',
    lrPrefix: '209/1212/1',
    center: [-1.2950, 36.8050],
    color: '#94a3b8',
    polygon: [
      [-1.2850, 36.8000], [-1.2850, 36.8050], [-1.2920, 36.8050],
      [-1.2920, 36.8020], [-1.3000, 36.8020], [-1.3000, 36.7950],
      [-1.2950, 36.7950],
    ],
  },
]
