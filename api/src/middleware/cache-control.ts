import type { RequestHandler } from "express";

export const cacheControl = (value: string): RequestHandler => {
	return (_request, response, next) => {
		response.setHeader("Cache-Control", value);
		next();
	};
};
