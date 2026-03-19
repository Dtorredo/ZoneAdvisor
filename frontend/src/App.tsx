'use client'

import { useState } from 'react'
import DashboardLayout from '@/components/dashboard/layout'
import AssessmentForm from '@/components/dashboard/assessment-form'
import ResultsReport from '@/components/dashboard/results-report'
import ZoneMap from '@/components/dashboard/zone-map'
import { createInitialMemory, updateMemoryCalculations } from '@/engine/WorkingMemory'
import { InferenceEngine } from '@/engine/InferenceEngine'
import { ExplanationModule, type ReportItem } from '@/engine/ExplanationModule'

export default function Page() {
  const [results, setResults] = useState<any>(null)
  const [info, setInfo] = useState<any>({ lrNumber: '' })
  const [isLoading, setIsLoading] = useState(false)

  // Zone selection state — shared between map and form
  const [selectedZone, setSelectedZone] = useState<string | null>(null)
  const [zoneFormPatch, setZoneFormPatch] = useState<{ zoneId: string; lrPrefix: string; name: string } | null>(null)

  const handleZoneSelect = (zone: { zoneId: string; name: string; lrPrefix: string }) => {
    setSelectedZone(zone.zoneId)
    setZoneFormPatch(zone)
  }

  const handleSubmit = async (formData: any) => {
    setIsLoading(true)
    
    await new Promise(resolve => setTimeout(resolve, 800))
    
    const memory = createInitialMemory();
    memory.lr_number = formData.lrNumber || '';
    memory.zone_class = formData.zoneClassification || '';
    memory.on_sewer = formData.sewerStatus === 'Yes' ? true : false;
    memory.land_use = formData.intendedUse as any;
    memory.plot_size_sqm = Number(formData.plotSize) || 0;
    memory.ground_coverage_sqm = Number(formData.groundCoverage) || 0;
    memory.total_floor_area = Number(formData.totalFloorArea) || 0;
    memory.floors = Number(formData.numFloors) || 0;
    memory.occupancy = Number(formData.occupancy) || 0;
    memory.escape_routes = Number(formData.escapeRoutes) || 0;
    memory.staircase_width_m = Number(formData.staircaseWidth) || 0;
    memory.exit_width_m = Number(formData.fireExitWidth) || 0;
    memory.ceiling_height_m = Number(formData.ceilingHeight) || 0;
    memory.window_area_sqm = Number(formData.windowArea) || 0;
    memory.roof_area_sqm = Number(formData.roofArea) || 0;
    memory.units = Number(formData.numUnits) || 0;

    // Risk & Environmental
    memory.is_riparian = formData.isRiparian;
    memory.flood_zone_name = formData.floodZone;

    // Provisions
    memory.parking_bays_provided = Number(formData.parkingProvided) || 0;
    memory.water_storage_provided_liters = Number(formData.waterStorageProvided) || 0;
    memory.has_lift = formData.hasLift;
    memory.has_fire_hydrant = formData.hasFireHydrant;
    memory.has_solar_heating = formData.hasSolarHeating;
    memory.has_rainwater_harvesting = formData.hasRainwaterHarvesting;

    const evaluatedMemory = updateMemoryCalculations(memory);
    
    const engine = new InferenceEngine();
    const { logs } = engine.run(evaluatedMemory);
    
    const report = ExplanationModule.generateReport(evaluatedMemory, logs);
    
    const mapItems = (items: ReportItem[]) => {
      return items.map(item => ({
        title: item.title,
        status: item.status, 
        message: item.description,
        calculated: item.values && Object.keys(item.values).length > 0
          ? Object.entries(item.values).map(([k,v]) => `${k}: ${v}`).join(', ')
          : 'Met Requirements',
        permitted: '-',
        reference: item.legalRef
      }));
    };

    // Filter infrastructure items to only show what's relevant to the user's inputs.
    // This mirrors the assessment form's conditional "Required Provisions" logic.
    const isInfraRelevant = (item: ReportItem): boolean => {
      const id = item.id;
      // Parking: only relevant for Commercial or Mixed-Use
      if (id === 'I-101' || id === 'I-104') {
        return formData.intendedUse === 'Commercial' || formData.intendedUse === 'Mixed-Use';
      }
      // Fire hydrant: only relevant if total floor area > 1000
      if (id === 'I-103') {
        return Number(formData.totalFloorArea) > 1000;
      }
      // Solar heating: only for Residential with 3+ units
      if (id === 'I-105') {
        return formData.intendedUse === 'Residential' && Number(formData.numUnits) >= 3;
      }
      // Rainwater harvesting: only if roof area > 100
      if (id === 'I-106') {
        return Number(formData.roofArea) > 100;
      }
      // Water storage: only if occupancy provided
      if (id === 'I-107') {
        return Number(formData.occupancy) > 0;
      }
      // All others (sewer/NEMA) are always relevant
      return true;
    };

    const filteredInfra = report.infrastructureItems.filter(isInfraRelevant);

    const finalResults = {
      status: report.complianceStatus === 'APPROVED' ? 'compliance' : 
              report.complianceStatus === 'REJECTED' ? 'violation' : 'advisory',
      summary: report.complianceStatus === 'APPROVED' ? 'Compliance Certificate' : 
               report.complianceStatus === 'REJECTED' ? 'Violation Report' : 'Advisory Note',
      details: [
        {
          category: 'Risk & Environmental Assessment',
          rules: mapItems(report.riskItems)
        },
        {
          category: 'Zoning & Density Verification',
          rules: mapItems(report.zoningItems)
        },
        {
          category: 'Life Safety Verification',
          rules: mapItems(report.safetyItems)
        },
        {
          category: 'Infrastructure Verification',
          rules: mapItems(filteredInfra)
        }
      ]
    };

    setInfo({ lrNumber: formData.lrNumber });
    setResults(finalResults)
    setIsLoading(false)
  }

  return (
    <DashboardLayout>
      {/* Top row: Map + Form side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <ZoneMap onZoneSelect={handleZoneSelect} selectedZone={selectedZone} />
        <AssessmentForm onSubmit={handleSubmit} isLoading={isLoading} zoneFromMap={zoneFormPatch} />
      </div>

      {/* Bottom row: Report full width */}
      <ResultsReport results={results} info={info} isLoading={isLoading} />
    </DashboardLayout>
  )
}
