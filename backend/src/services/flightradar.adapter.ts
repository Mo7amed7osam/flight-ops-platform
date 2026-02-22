export interface FlightTrackingProvider {
  getLiveFlightStatus(flightNo: string): Promise<{
    status: string;
    latitude?: number;
    longitude?: number;
    lastUpdateAt: string;
  }>;
}

export class StubFlightTrackingProvider implements FlightTrackingProvider {
  async getLiveFlightStatus(flightNo: string) {
    return {
      status: `No external tracker configured for ${flightNo}`,
      lastUpdateAt: new Date().toISOString(),
    };
  }
}

export const flightTrackingProvider: FlightTrackingProvider = new StubFlightTrackingProvider();
