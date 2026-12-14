import { Router } from "express";
import {
	getAuthenticatedUser,
	requireUser,
} from "../../middleware/authentication.ts";
import { idSchema } from "../../schemas/common.ts";
import { createTourSchema } from "../../schemas/tours.ts";
import { createTour, deleteTour } from "../../services/tours.ts";

export const toursRouter = Router();

toursRouter.post("/", requireUser, async (request, response) => {
	const input = createTourSchema.parse(request.body);
	const result = await createTour(getAuthenticatedUser(request).id, input);
	if (result.status === "guide-missing") {
		response.status(400).json({ error: "guiden finns inte" });
		return;
	}
	response.json(result.tour);
});

toursRouter.delete("/:id", requireUser, async (request, response) => {
	const parsedId = idSchema.safeParse(request.params["id"]);
	if (!parsedId.success) {
		response.status(400).json({ error: "ogiltigt id" });
		return;
	}
	const result = await deleteTour(parsedId.data, getAuthenticatedUser(request));
	if (result.status === "not-found") {
		response.status(404).json({ error: "hittades inte" });
		return;
	}
	if (result.status === "forbidden") {
		response.status(403).json({ error: "inte din tur" });
		return;
	}
	response.json({ ok: true });
});
