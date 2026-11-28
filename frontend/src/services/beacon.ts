import {
  type BeaconCreate,
  type BeaconPublic,
  type BeaconsPublic,
  BeaconsService,
  type BeaconUpdate,
} from "@/client"
import { t } from "@/i18n/locale"

import { unwrapApi } from "./api-errors"

export interface BeaconFilters {
  site_id?: string
  artifact_id?: string
  skip?: number
  limit?: number
}

export const beaconKeys = {
  all: ["beacons"] as const,

  lists: () => [...beaconKeys.all, "list"] as const,

  list: (filters: BeaconFilters) => [...beaconKeys.lists(), filters] as const,

  details: () => [...beaconKeys.all, "detail"] as const,

  detail: (beaconId: string) => [...beaconKeys.details(), beaconId] as const,
}

export const beaconsService = {
  async list(filters: BeaconFilters = {}): Promise<BeaconsPublic> {
    return unwrapApi(
      BeaconsService.readBeacons({ query: filters }),
      t("Beacon"),
    )
  },

  async get(beaconId: string): Promise<BeaconPublic> {
    return unwrapApi(
      BeaconsService.readBeacon({
        path: { beacon_id: beaconId },
      }),
      t("Beacon"),
    )
  },

  async create(input: BeaconCreate): Promise<BeaconPublic> {
    return unwrapApi(BeaconsService.createBeacon({ body: input }), t("Beacon"))
  },

  async update(beaconId: string, input: BeaconUpdate): Promise<BeaconPublic> {
    return unwrapApi(
      BeaconsService.updateBeacon({
        path: { beacon_id: beaconId },
        body: input,
      }),
      t("Beacon"),
    )
  },

  async deactivate(beaconId: string): Promise<void> {
    await unwrapApi(
      BeaconsService.deleteBeacon({
        path: { beacon_id: beaconId },
      }),
      t("Beacon"),
    )
  },
}
