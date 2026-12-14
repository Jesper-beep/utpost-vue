import type { TourRow } from "../db/schema/tours/index.ts";

export type CreateTourResult =
	| { status: "created"; tour: TourRow }
	| { status: "guide-missing" };

export type DeleteTourResult =
	| { status: "deleted" }
	| { status: "forbidden" }
	| { status: "not-found" };
