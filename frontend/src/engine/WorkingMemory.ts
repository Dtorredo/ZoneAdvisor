export type FactValue = string | number | boolean | null | string[];

export interface WorkingMemory {
  // Input facts
  lr_number: string;
  zone_class: string;
  plot_size_sqm: number;
  land_use: 'Residential' | 'Commercial' | 'Mixed-Use' | 'Industrial' | 'Public';
  floors: number;
  occupancy: number;
  on_sewer: boolean;
  total_floor_area: number;
  ground_coverage_sqm: number;
  exit_width_m: number;
  staircase_width_m: number;
  has_staircase: boolean;
  escape_routes: number;
  ceiling_height_m: number;
  window_area_sqm: number;
  roof_area_sqm: number;
  units: number;

  // Risk & Environmental
  is_riparian: boolean;
  flood_zone_name: string; // "None" or specific zone name

  // Provided infrastructure (Dynamic Inputs)
  parking_bays_provided: number;
  has_lift: boolean;
  has_fire_hydrant: boolean;
  has_solar_heating: boolean;
  has_rainwater_harvesting: boolean;
  water_storage_provided_liters: number;
  
  // Calculated facts
  calculated_ground_coverage: number;
  calculated_plot_ratio: number;
  plot_size_acre: number;
  ventilation_ratio: number;

  [key: string]: FactValue;
}

export const createInitialMemory = (): WorkingMemory => ({
  lr_number: '',
  zone_class: '',
  plot_size_sqm: 0,
  land_use: 'Residential',
  floors: 0,
  occupancy: 0,
  on_sewer: false,
  total_floor_area: 0,
  ground_coverage_sqm: 0,
  exit_width_m: 0,
  staircase_width_m: 0,
  has_staircase: false,
  escape_routes: 0,
  ceiling_height_m: 0,
  window_area_sqm: 0,
  roof_area_sqm: 0,
  units: 0,

  is_riparian: false,
  flood_zone_name: 'None',

  parking_bays_provided: 0,
  has_lift: false,
  has_fire_hydrant: false,
  has_solar_heating: false,
  has_rainwater_harvesting: false,
  water_storage_provided_liters: 0,
  
  calculated_ground_coverage: 0,
  calculated_plot_ratio: 0,
  plot_size_acre: 0,
  ventilation_ratio: 0
});

export const updateMemoryCalculations = (memory: WorkingMemory): WorkingMemory => {
  if (memory.plot_size_sqm > 0) {
    memory.calculated_ground_coverage = memory.ground_coverage_sqm / memory.plot_size_sqm;
    memory.calculated_plot_ratio = memory.total_floor_area / memory.plot_size_sqm;
    memory.plot_size_acre = memory.plot_size_sqm / 4046.86;
  }
  
  if (memory.total_floor_area > 0) {
    memory.ventilation_ratio = memory.window_area_sqm / memory.total_floor_area;
  }

  // Auto-detect staircase provision
  if (Number(memory.staircase_width_m) > 0) {
    memory.has_staircase = true;
  }
  
  return memory;
};
