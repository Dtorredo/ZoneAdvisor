import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface AssessmentFormProps {
  onSubmit: (data: any) => void
  isLoading: boolean
  zoneFromMap?: { zoneId: string; lrPrefix: string; name: string } | null
}

export default function AssessmentForm({ onSubmit, isLoading, zoneFromMap }: AssessmentFormProps) {
  const [formData, setFormData] = useState({
    lrNumber: '',
    zoneClassification: 'Zone 1',
    sewerStatus: 'Yes',
    intendedUse: 'Residential',
    plotSize: '',
    groundCoverage: '',
    totalFloorArea: '',
    numFloors: '',
    occupancy: '',
    escapeRoutes: '',
    staircaseWidth: '',
    fireExitWidth: '',
    ceilingHeight: '',
    windowArea: '',
    roofArea: '',
    numUnits: '',
    parkingProvided: '',
    waterStorageProvided: '',
    isRiparian: false,
    floodZone: 'None',
    hasLift: false,
    hasFireHydrant: false,
    hasSolarHeating: false,
    hasRainwaterHarvesting: false,
  })

  const [lrFeedback, setLrFeedback] = useState('')
  const [errors, setErrors] = useState<Record<string, boolean>>({})

  // Auto-fill when a zone is selected from the map
  useEffect(() => {
    if (zoneFromMap) {
      setFormData(prev => ({
        ...prev,
        zoneClassification: zoneFromMap.zoneId,
        lrNumber: zoneFromMap.lrPrefix,
      }))
      setLrFeedback(`📍 ${zoneFromMap.name} — Zone & LR auto-filled from map`)
      setTimeout(() => setLrFeedback(''), 4000)
    }
  }, [zoneFromMap])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    const finalValue = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    setFormData(prev => ({ ...prev, [name]: finalValue }))
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: false }))
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    const newErrors: Record<string, boolean> = {}
    const requiredFields = [
      'lrNumber', 'plotSize', 'groundCoverage', 'totalFloorArea', 
      'numFloors', 'occupancy', 'escapeRoutes', 'staircaseWidth', 'fireExitWidth'
    ]

    requiredFields.forEach(field => {
      if (!formData[field as keyof typeof formData]) {
        newErrors[field] = true
      }
    })

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    onSubmit(formData)
  }

  const selectClass = "w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-900 focus:ring-2 focus:ring-slate-300 focus:border-transparent outline-none text-sm"
  const legendClass = "text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 pb-3 border-b border-slate-100"
  const labelClass = "block text-sm font-medium text-slate-700 mb-1.5"

  // Logic for dynamic fields
  const showParking = formData.intendedUse === 'Commercial' || formData.intendedUse === 'Mixed-Use';
  const showLift = Number(formData.numFloors) > 6;
  const showFireHydrant = Number(formData.totalFloorArea) > 1000;
  const showSolar = formData.intendedUse === 'Residential' && Number(formData.numUnits) >= 3;
  const showRainwater = Number(formData.roofArea) > 100;
  const showWaterStorage = Number(formData.occupancy) > 0;

  return (
    <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200 overflow-y-auto max-h-[calc(100vh-100px)]">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-900 mb-1">Project Assessment</h2>
        <p className="text-sm text-slate-500">Enter building details for compliance verification</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-7">
        {/* Risk & Environmental */}
        <fieldset className="bg-red-50/50 p-4 rounded-xl border border-red-100">
          <legend className="text-xs font-bold text-red-600 uppercase tracking-wider mb-2">2026 Risk Assessment Overlay</legend>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-slate-700">Is property on Riparian Land?</label>
              <input 
                type="checkbox" 
                name="isRiparian" 
                checked={formData.isRiparian} 
                onChange={handleChange} 
                className="w-5 h-5 rounded border-slate-300 text-red-600 focus:ring-red-500"
              />
            </div>
            <div>
              <label className={labelClass}>Designated Flood Zone (March 2026 Registry)</label>
              <select name="floodZone" value={formData.floodZone} onChange={handleChange} className={selectClass}>
                <option value="None">None - Low Risk</option>
                <option value="Nairobi River Riparian">Nairobi River Riparian</option>
                <option value="South C - Mbagathi Bank">South C - Mbagathi Bank</option>
                <option value="Kasarani Wetland">Kasarani Wetland</option>
                <option value="Githurai Drainage Basin">Githurai Drainage Basin</option>
              </select>
            </div>
          </div>
        </fieldset>

        {/* Location Details */}
        <fieldset>
          <legend className={legendClass}>Location Details</legend>
          <div className="space-y-4">
            <div>
              <label className={labelClass}>LR Number</label>
              <Input 
                type="text" 
                name="lrNumber" 
                value={formData.lrNumber} 
                onChange={handleChange} 
                placeholder="Auto-filled from map or enter manually" 
                className={`bg-slate-50 text-slate-900 placeholder:text-slate-400 ${errors.lrNumber ? 'border-red-500 ring-1 ring-red-500' : 'border-slate-200'}`}
              />
              {lrFeedback && <p className="mt-1.5 text-[11px] font-medium text-blue-600 animate-pulse">{lrFeedback}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Zone Classification</label>
                <select name="zoneClassification" value={formData.zoneClassification} onChange={handleChange} className={selectClass}>
                  {[...Array(19)].map((_, i) => (
                    <option key={i+1} value={`Zone ${i+1}`}>{`Zone ${i+1}`}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Sewered Status</label>
                <select name="sewerStatus" value={formData.sewerStatus} onChange={handleChange} className={selectClass}>
                  <option>Yes</option>
                  <option>No</option>
                </select>
              </div>
            </div>
          </div>
        </fieldset>

        {/* Building Specs */}
        <fieldset>
          <legend className={legendClass}>Building Specifications</legend>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Intended Land Use</label>
                <select name="intendedUse" value={formData.intendedUse} onChange={handleChange} className={selectClass}>
                  <option>Residential</option>
                  <option>Commercial</option>
                  <option>Mixed-Use</option>
                  <option>Industrial</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Number of Units</label>
                <Input type="number" name="numUnits" value={formData.numUnits} onChange={handleChange} placeholder="0" className="bg-slate-50 border-slate-200 text-slate-900" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Plot Size (sq.m)</label>
                <Input type="number" name="plotSize" value={formData.plotSize} onChange={handleChange} placeholder="0" className={`bg-slate-50 text-slate-900 ${errors.plotSize ? 'border-red-500 ring-1 ring-red-500' : 'border-slate-200'}`} />
              </div>
              <div>
                <label className={labelClass}>Ground Coverage (sq.m)</label>
                <Input type="number" name="groundCoverage" value={formData.groundCoverage} onChange={handleChange} placeholder="0" className={`bg-slate-50 text-slate-900 ${errors.groundCoverage ? 'border-red-500 ring-1 ring-red-500' : 'border-slate-200'}`} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Total Floor Area (sq.m)</label>
                <Input type="number" name="totalFloorArea" value={formData.totalFloorArea} onChange={handleChange} placeholder="0" className={`bg-slate-50 text-slate-900 ${errors.totalFloorArea ? 'border-red-500 ring-1 ring-red-500' : 'border-slate-200'}`} />
              </div>
              <div>
                <label className={labelClass}>Number of Floors</label>
                <Input type="number" name="numFloors" value={formData.numFloors} onChange={handleChange} placeholder="0" className={`bg-slate-50 text-slate-900 ${errors.numFloors ? 'border-red-500 ring-1 ring-red-500' : 'border-slate-200'}`} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Roof Area (sq.m)</label>
                <Input type="number" name="roofArea" value={formData.roofArea} onChange={handleChange} placeholder="0" className="bg-slate-50 border-slate-200 text-slate-900" />
              </div>
              <div>
                <label className={labelClass}>Ceiling Height (m)</label>
                <Input type="number" name="ceilingHeight" value={formData.ceilingHeight} onChange={handleChange} placeholder="2.4" step="0.1" className="bg-slate-50 border-slate-200 text-slate-900" />
              </div>
            </div>
            <div>
              <label className={labelClass}>Total Window Area (sq.m)</label>
              <Input type="number" name="windowArea" value={formData.windowArea} onChange={handleChange} placeholder="0" step="0.1" className="bg-slate-50 border-slate-200 text-slate-900" />
            </div>
          </div>
        </fieldset>

        {/* Safety & Capacity */}
        <fieldset>
          <legend className={legendClass}>Safety &amp; Capacity</legend>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Estimated Occupancy</label>
                <Input type="number" name="occupancy" value={formData.occupancy} onChange={handleChange} placeholder="0" className={`bg-slate-50 text-slate-900 ${errors.occupancy ? 'border-red-500 ring-1 ring-red-500' : 'border-slate-200'}`} />
              </div>
              <div>
                <label className={labelClass}>Escape Routes</label>
                <Input type="number" name="escapeRoutes" value={formData.escapeRoutes} onChange={handleChange} placeholder="0" className={`bg-slate-50 text-slate-900 ${errors.escapeRoutes ? 'border-red-500 ring-1 ring-red-500' : 'border-slate-200'}`} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Staircase Width (m)</label>
                <Input type="number" name="staircaseWidth" value={formData.staircaseWidth} onChange={handleChange} placeholder="0" step="0.1" className={`bg-slate-50 text-slate-900 ${errors.staircaseWidth ? 'border-red-500 ring-1 ring-red-500' : 'border-slate-200'}`} />
              </div>
              <div>
                <label className={labelClass}>Fire Exit Width (m)</label>
                <Input type="number" name="fireExitWidth" value={formData.fireExitWidth} onChange={handleChange} placeholder="0" step="0.1" className={`bg-slate-50 text-slate-900 ${errors.fireExitWidth ? 'border-red-500 ring-1 ring-red-500' : 'border-slate-200'}`} />
              </div>
            </div>
          </div>
        </fieldset>

        {/* Dynamic Infrastructure Requirements */}
        {(showParking || showLift || showFireHydrant || showSolar || showRainwater || showWaterStorage) && (
          <fieldset className="bg-blue-50/30 p-4 rounded-xl border border-blue-100">
            <legend className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-2">Required Provisions</legend>
            <div className="space-y-4">
              {showParking && (
                <div>
                  <label className={labelClass}>Parking Bays Provided</label>
                  <Input type="number" name="parkingProvided" value={formData.parkingProvided} onChange={handleChange} placeholder="0" className="bg-white border-slate-200 text-slate-900" />
                </div>
              )}
              {showLift && (
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-slate-700">Passenger Lift Installed?</label>
                  <input type="checkbox" name="hasLift" checked={formData.hasLift} onChange={handleChange} className="w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                </div>
              )}
              {showFireHydrant && (
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-slate-700">Fire Hydrant Installed?</label>
                  <input type="checkbox" name="hasFireHydrant" checked={formData.hasFireHydrant} onChange={handleChange} className="w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                </div>
              )}
              {showSolar && (
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-slate-700">Solar Water Heating?</label>
                  <input type="checkbox" name="hasSolarHeating" checked={formData.hasSolarHeating} onChange={handleChange} className="w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                </div>
              )}
              {showRainwater && (
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-slate-700">Rainwater Harvesting?</label>
                  <input type="checkbox" name="hasRainwaterHarvesting" checked={formData.hasRainwaterHarvesting} onChange={handleChange} className="w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                </div>
              )}
              {showWaterStorage && (
                <div>
                  <label className={labelClass}>Water Storage Provided (Liters)</label>
                  <Input type="number" name="waterStorageProvided" value={formData.waterStorageProvided} onChange={handleChange} placeholder="0" className="bg-white border-slate-200 text-slate-900" />
                </div>
              )}
            </div>
          </fieldset>
        )}

        <div className="space-y-3">
          {Object.keys(errors).length > 0 && (
            <p className="text-center text-xs font-semibold text-red-500 animate-bounce">⚠️ Please fill in all highlighted fields</p>
          )}
          <Button type="submit" disabled={isLoading} className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-md transition-all duration-300 disabled:opacity-50">
            {isLoading ? 'Verifying...' : 'Verify Compliance Structure'}
          </Button>
        </div>
      </form>
    </div>
  )
}
