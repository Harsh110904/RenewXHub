// Enhanced India-specific CO2 emission factors
const EMISSION_FACTORS = {
  transportation: {
    petrolCar: 0.2392,      // kg CO2/km for average Indian petrol car
    dieselCar: 0.2677,      // kg CO2/km for average Indian diesel car
    electricCar: 0.0855,    // kg CO2/km (considering India's grid mix)
    hybridCar: 0.1596,      // kg CO2/km for hybrid vehicles
    motorcycle: 0.0847,     // kg CO2/km for motorcycles
    bus: 0.0411,           // kg CO2/km for public bus
    train: 0.0285,         // kg CO2/km for Indian railways
    autoRickshaw: 0.0654,  // kg CO2/km for auto-rickshaw
    flightDomestic: 0.246, // kg CO2/passenger-km
    walking: 0,
    cycling: 0
  },
  electricity: {
    coal: 0.96,            // kg CO2/kWh - Coal power plants
    solar: 0.041,          // kg CO2/kWh - Solar PV
    wind: 0.011,           // kg CO2/kWh - Wind power
    hydro: 0.024,          // kg CO2/kWh - Hydroelectric
    nuclear: 0.012,        // kg CO2/kWh - Nuclear power
    gridAverage: 0.82      // kg CO2/kWh - India's grid average
  },
  cooking: {
    lpg: 2.98,             // kg CO2/kg LPG
    naturalGas: 2.75,      // kg CO2/kg natural gas
    kerosene: 2.52,        // kg CO2/liter
    biomass: 0.0,          // Considered carbon neutral
    electric: 0.82,        // kg CO2/kWh (same as grid average)
    solar: 0.0             // Solar cooking
  },
  food: {
    beef: 27.0,            // kg CO2/kg
    mutton: 24.0,          // kg CO2/kg
    chicken: 6.9,          // kg CO2/kg
    fish: 5.4,             // kg CO2/kg
    rice: 4.0,             // kg CO2/kg
    wheat: 1.4,            // kg CO2/kg
    vegetables: 2.0,       // kg CO2/kg
    dairy: 3.2,            // kg CO2/kg
    pulses: 0.9            // kg CO2/kg
  }
};

export function calculateTransportationEmission(vehicleType, distance, passengers = 1) {
  const factor = EMISSION_FACTORS.transportation[vehicleType];
  if (!factor) {
    throw new Error(`Unknown vehicle type: ${vehicleType}`);
  }
  
  // For shared transport, divide by number of passengers
  const emissionPerPassenger = (distance * factor) / passengers;
  return parseFloat(emissionPerPassenger.toFixed(3));
}

export function calculateElectricityEmission(consumption, source = 'gridAverage') {
  const factor = EMISSION_FACTORS.electricity[source];
  if (!factor) {
    throw new Error(`Unknown electricity source: ${source}`);
  }
  
  const emissions = consumption * factor;
  return parseFloat(emissions.toFixed(3));
}

export function calculateCookingEmission(fuelType, usage) {
  const factor = EMISSION_FACTORS.cooking[fuelType];
  if (!factor) {
    throw new Error(`Unknown cooking fuel: ${fuelType}`);
  }
  
  let emissions;
  if (fuelType === 'electric') {
    // Usage in hours, assuming 2kW cooking appliance
    emissions = usage * 2 * factor;
  } else {
    // Usage in kg or liters
    emissions = usage * factor;
  }
  
  return parseFloat(emissions.toFixed(3));
}

export function calculateHouseholdEmission(applianceUsage, electricitySource = 'gridAverage') {
  const electricityFactor = EMISSION_FACTORS.electricity[electricitySource];
  
  // Average power consumption of common appliances (kW)
  const appliancePower = {
    refrigerator: 0.15,      // 150W average
    airConditioner: 1.5,     // 1.5kW
    washingMachine: 0.5,     // 500W
    television: 0.1,         // 100W
    lights: 0.01,            // 10W per bulb
    fan: 0.075,              // 75W
    waterHeater: 2.0,        // 2kW
    microwave: 1.2,          // 1.2kW
    computer: 0.3            // 300W
  };
  
  let totalConsumption = 0;
  
  for (const [appliance, hours] of Object.entries(applianceUsage)) {
    if (appliancePower[appliance]) {
      totalConsumption += appliancePower[appliance] * hours;
    }
  }
  
  const emissions = totalConsumption * electricityFactor;
  return parseFloat(emissions.toFixed(3));
}

export function calculateFoodEmission(foodConsumption) {
  let totalEmissions = 0;
  
  for (const [foodType, quantity] of Object.entries(foodConsumption)) {
    const factor = EMISSION_FACTORS.food[foodType];
    if (factor) {
      totalEmissions += quantity * factor;
    }
  }
  
  return parseFloat(totalEmissions.toFixed(3));
}

export function calculateTotalFootprint(data) {
  const footprint = {
    transportation: 0,
    electricity: 0,
    cooking: 0,
    household: 0,
    food: 0,
    total: 0,
    category: 'total'
  };
  
  // Calculate transportation emissions
  if (data.transportation && Array.isArray(data.transportation)) {
    footprint.transportation = data.transportation.reduce((sum, trip) => {
      return sum + calculateTransportationEmission(
        trip.vehicleType, 
        trip.distance, 
        trip.passengers || 1
      );
    }, 0);
  }
  
  // Calculate electricity emissions
  if (data.electricity && Array.isArray(data.electricity)) {
    footprint.electricity = data.electricity.reduce((sum, usage) => {
      return sum + calculateElectricityEmission(usage.consumption, usage.source);
    }, 0);
  }
  
  // Calculate cooking emissions
  if (data.cooking && Array.isArray(data.cooking)) {
    footprint.cooking = data.cooking.reduce((sum, cooking) => {
      return sum + calculateCookingEmission(cooking.fuelType, cooking.usage);
    }, 0);
  }
  
  // Calculate household emissions
  if (data.household && Array.isArray(data.household)) {
    footprint.household = data.household.reduce((sum, household) => {
      return sum + calculateHouseholdEmission(household.appliances, household.electricitySource);
    }, 0);
  }
  
  // Calculate food emissions
  if (data.food && Array.isArray(data.food)) {
    footprint.food = data.food.reduce((sum, food) => {
      return sum + calculateFoodEmission(food.items);
    }, 0);
  }
  
  footprint.total = footprint.transportation + footprint.electricity + 
                   footprint.cooking + footprint.household + footprint.food;
  
  // Round all values
  Object.keys(footprint).forEach(key => {
    if (typeof footprint[key] === 'number') {
      footprint[key] = parseFloat(footprint[key].toFixed(3));
    }
  });
  
  return footprint;
}

export function getMitigationRecommendations(footprint) {
  const recommendations = [];
  
  // Transportation recommendations
  if (footprint.transportation > 5) {
    recommendations.push({
      category: 'transportation',
      priority: 'high',
      suggestion: 'Switch to electric vehicle for daily commute',
      potentialReduction: footprint.transportation * 0.64, // 64% reduction
      implementation: 'Consider EV purchase or lease options'
    });
    
    recommendations.push({
      category: 'transportation',
      priority: 'medium',
      suggestion: 'Use public transport for 50% of trips',
      potentialReduction: footprint.transportation * 0.4, // 40% reduction
      implementation: 'Plan routes using metro, bus, or train'
    });
  }
  
  // Electricity recommendations
  if (footprint.electricity > 3) {
    recommendations.push({
      category: 'electricity',
      priority: 'high',
      suggestion: 'Install rooftop solar panels',
      potentialReduction: footprint.electricity * 0.8, // 80% reduction
      implementation: 'Contact solar installation companies for quotes'
    });
    
    recommendations.push({
      category: 'electricity',
      priority: 'medium',
      suggestion: 'Switch to LED lights and energy-efficient appliances',
      potentialReduction: footprint.electricity * 0.25, // 25% reduction
      implementation: 'Replace incandescent bulbs and old appliances'
    });
  }
  
  // Cooking recommendations
  if (footprint.cooking > 2) {
    recommendations.push({
      category: 'cooking',
      priority: 'medium',
      suggestion: 'Switch to induction cooking with renewable electricity',
      potentialReduction: footprint.cooking * 0.7, // 70% reduction
      implementation: 'Install induction cooktop and use solar power'
    });
  }
  
  // Food recommendations
  if (footprint.food > 10) {
    recommendations.push({
      category: 'food',
      priority: 'medium',
      suggestion: 'Reduce meat consumption by 50%',
      potentialReduction: footprint.food * 0.4, // 40% reduction
      implementation: 'Adopt plant-based meals 3-4 days per week'
    });
  }
  
  // Sort by potential reduction (highest first)
  return recommendations.sort((a, b) => b.potentialReduction - a.potentialReduction);
}

export { EMISSION_FACTORS };