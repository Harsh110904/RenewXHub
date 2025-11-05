// India-specific CO2 emission factors (kg CO2 per unit)
const EMISSION_FACTORS = {
  // Transport (kg CO2 per km)
  transport: {
    petrol: 0.2392,      // kg CO2/km for average petrol car
    diesel: 0.2677,      // kg CO2/km for average diesel car
    ev: 0.0855,          // kg CO2/km (considering India's grid mix)
    hybrid: 0.1596,      // kg CO2/km for hybrid vehicles
    public: 0.0411,      // kg CO2/km for public transport
    walking: 0,
    cycling: 0
  },
  
  // Electricity (kg CO2 per kWh) - India grid mix
  electricity: {
    grid: 0.82,          // India's average grid emission factor
    coal: 0.96,          // Coal-based electricity
    solar: 0.041,        // Solar PV
    hydro: 0.024,        // Hydroelectric
    wind: 0.011,         // Wind power
    nuclear: 0.012       // Nuclear power
  },
  
  // Cooking fuels (kg CO2 per unit)
  cooking: {
    lpg: 2.98,           // kg CO2 per kg LPG
    electric: 0.82,      // kg CO2 per kWh (same as grid)
    biomass: 0.0,        // Considered carbon neutral
    solar: 0.0           // Solar cooking
  },
  
  // Appliances (average daily consumption in kWh)
  appliances: {
    refrigerator: 1.5,
    airConditioner: 3.5,
    washingMachine: 0.8,
    television: 0.15,
    lights: 0.5,
    fan: 0.075,
    waterHeater: 2.0
  }
};

// Vehicle fuel efficiency (km per liter or kWh/100km for EV)
const FUEL_EFFICIENCY = {
  petrol: 15,           // km/l average for Indian cars
  diesel: 18,           // km/l average for Indian cars
  ev: 15,               // kWh/100km for Indian EVs
  hybrid: 22            // km/l for hybrid vehicles
};

export class CarbonCalculator {
  
  // Calculate transport emissions
  static calculateTransportEmissions(vehicleType, distance, customEfficiency = null) {
    if (!EMISSION_FACTORS.transport[vehicleType]) {
      throw new Error(`Unsupported vehicle type: ${vehicleType}`);
    }
    
    const emissionFactor = EMISSION_FACTORS.transport[vehicleType];
    const emissions = distance * emissionFactor;
    
    return {
      emissions: parseFloat(emissions.toFixed(3)),
      distance,
      vehicleType,
      emissionFactor,
      fuelEfficiency: customEfficiency || FUEL_EFFICIENCY[vehicleType] || 0
    };
  }
  
  // Calculate electricity emissions
  static calculateElectricityEmissions(consumption, source = 'grid') {
    if (!EMISSION_FACTORS.electricity[source]) {
      throw new Error(`Unsupported electricity source: ${source}`);
    }
    
    const emissionFactor = EMISSION_FACTORS.electricity[source];
    const emissions = consumption * emissionFactor;
    
    return {
      emissions: parseFloat(emissions.toFixed(3)),
      consumption,
      source,
      emissionFactor
    };
  }
  
  // Calculate cooking emissions
  static calculateCookingEmissions(fuelType, usage) {
    if (!EMISSION_FACTORS.cooking[fuelType]) {
      throw new Error(`Unsupported cooking fuel: ${fuelType}`);
    }
    
    const emissionFactor = EMISSION_FACTORS.cooking[fuelType];
    let emissions;
    
    if (fuelType === 'electric') {
      // Usage in hours, convert to kWh (assuming 2kW cooking appliance)
      emissions = usage * 2 * emissionFactor;
    } else {
      // Usage in kg for LPG
      emissions = usage * emissionFactor;
    }
    
    return {
      emissions: parseFloat(emissions.toFixed(3)),
      usage,
      fuelType,
      emissionFactor
    };
  }
  
  // Calculate household appliance emissions
  static calculateApplianceEmissions(appliances, electricitySource = 'grid') {
    const electricityFactor = EMISSION_FACTORS.electricity[electricitySource];
    let totalConsumption = 0;
    const breakdown = {};
    
    for (const [appliance, hours] of Object.entries(appliances)) {
      if (EMISSION_FACTORS.appliances[appliance]) {
        const consumption = EMISSION_FACTORS.appliances[appliance] * hours;
        totalConsumption += consumption;
        breakdown[appliance] = {
          consumption,
          emissions: consumption * electricityFactor
        };
      }
    }
    
    return {
      totalEmissions: parseFloat((totalConsumption * electricityFactor).toFixed(3)),
      totalConsumption: parseFloat(totalConsumption.toFixed(3)),
      electricitySource,
      breakdown
    };
  }
  
  // Generate personalized mitigation suggestions
  static generateMitigationSuggestions(carbonData, userProfile) {
    const suggestions = [];
    
    // Transport suggestions
    if (carbonData.transport && carbonData.transport.emissions > 5) {
      if (carbonData.transport.vehicleType === 'petrol' || carbonData.transport.vehicleType === 'diesel') {
        suggestions.push({
          category: 'transport',
          suggestion: 'Switch 50% of trips to electric vehicle',
          potentialReduction: carbonData.transport.emissions * 0.5 * 0.64, // 64% reduction
          priority: 'high'
        });
        
        suggestions.push({
          category: 'transport',
          suggestion: 'Use public transport for 30% of trips',
          potentialReduction: carbonData.transport.emissions * 0.3 * 0.83, // 83% reduction
          priority: 'medium'
        });
      }
      
      suggestions.push({
        category: 'transport',
        suggestion: 'Combine trips and plan efficient routes',
        potentialReduction: carbonData.transport.emissions * 0.15,
        priority: 'low'
      });
    }
    
    // Electricity suggestions
    if (carbonData.electricity && carbonData.electricity.emissions > 3) {
      if (carbonData.electricity.source === 'grid' || carbonData.electricity.source === 'coal') {
        suggestions.push({
          category: 'electricity',
          suggestion: 'Install solar panels for 70% of electricity needs',
          potentialReduction: carbonData.electricity.emissions * 0.7 * 0.95, // 95% reduction
          priority: 'high'
        });
      }
      
      suggestions.push({
        category: 'electricity',
        suggestion: 'Switch to LED lights and energy-efficient appliances',
        potentialReduction: carbonData.electricity.emissions * 0.25,
        priority: 'medium'
      });
      
      suggestions.push({
        category: 'electricity',
        suggestion: 'Use natural lighting and reduce AC usage by 2 hours daily',
        potentialReduction: carbonData.electricity.emissions * 0.15,
        priority: 'low'
      });
    }
    
    // Cooking suggestions
    if (carbonData.cooking && carbonData.cooking.emissions > 2) {
      if (carbonData.cooking.fuelType === 'lpg') {
        suggestions.push({
          category: 'cooking',
          suggestion: 'Switch to induction cooking with solar electricity',
          potentialReduction: carbonData.cooking.emissions * 0.8,
          priority: 'medium'
        });
      }
      
      suggestions.push({
        category: 'cooking',
        suggestion: 'Use pressure cooker and optimize cooking methods',
        potentialReduction: carbonData.cooking.emissions * 0.2,
        priority: 'low'
      });
    }
    
    return suggestions.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
  }
  
  // Calculate comprehensive carbon footprint
  static calculateComprehensiveFootprint(data) {
    const results = {
      transport: null,
      electricity: null,
      cooking: null,
      appliances: null,
      totalEmissions: 0,
      breakdown: {},
      mitigationSuggestions: []
    };
    
    // Calculate transport emissions
    if (data.transport) {
      results.transport = this.calculateTransportEmissions(
        data.transport.vehicleType,
        data.transport.distance,
        data.transport.fuelEfficiency
      );
      results.totalEmissions += results.transport.emissions;
      results.breakdown.transport = results.transport.emissions;
    }
    
    // Calculate electricity emissions
    if (data.electricity) {
      results.electricity = this.calculateElectricityEmissions(
        data.electricity.consumption,
        data.electricity.source
      );
      results.totalEmissions += results.electricity.emissions;
      results.breakdown.electricity = results.electricity.emissions;
    }
    
    // Calculate cooking emissions
    if (data.cooking) {
      results.cooking = this.calculateCookingEmissions(
        data.cooking.fuelType,
        data.cooking.usage
      );
      results.totalEmissions += results.cooking.emissions;
      results.breakdown.cooking = results.cooking.emissions;
    }
    
    // Calculate appliance emissions
    if (data.appliances) {
      results.appliances = this.calculateApplianceEmissions(
        data.appliances,
        data.electricity?.source || 'grid'
      );
      results.totalEmissions += results.appliances.totalEmissions;
      results.breakdown.appliances = results.appliances.totalEmissions;
    }
    
    // Generate mitigation suggestions
    results.mitigationSuggestions = this.generateMitigationSuggestions(results, data.userProfile);
    
    // Round total emissions
    results.totalEmissions = parseFloat(results.totalEmissions.toFixed(3));
    
    return results;
  }
}

export { EMISSION_FACTORS, FUEL_EFFICIENCY };