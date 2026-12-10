export type User = { id: string; full_name: string; email: string };

export type AuthResponse = {
  access_token?: string; // missing only when signup succeeded but token creation failed
  refresh_token?: string;
  token_type: string;
  expires_in: number;
  user: User;
  message?: string;
};

export type TideDirection = "rising" | "falling" | "slack";

export type Beach = {
  id: string;
  name: string;
  description: string;
  latitude: string; // the Go model stores these as strings
  longitude: string;
  status: string;
  image_url: string; // may be ""
  timezone: string;
  current_tide: { date: string; height: number } | null; // null when WorldTides failed
  tide_prediction: {
    direction: TideDirection;
    current_height: number;
    current_time: string;
    upcoming_height: number;
    upcoming_time: string;
    change: number;
  } | null;
};

export type TideTable = {
  heights: { date: string; height: number }[];
  extremes: { date: string; height: number; type: "High" | "Low" }[];
};

export type BeachDetailResponse = { beach: Beach; tides: TideTable };

/** A beach from /beaches/nearby: the usual fields plus how far it is from the search point. */
export type NearbyBeach = Beach & { distance_km: number };

export type NearbyResponse = { radius_km: number; beaches: NearbyBeach[] };
