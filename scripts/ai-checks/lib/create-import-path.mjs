// Räknar ut importsökvägen från en testfil till filen som testas.

import { dirname, sep as pathSeparator, relative } from "node:path";

// Sökvägen går från testfilen till källfilen och slutar på .js, som i de andra testerna i repot.
export const createImportPath = (sourcePath, destinationPath) => {
	const relativePath = relative(dirname(destinationPath), sourcePath)
		.split(pathSeparator)
		.join("/")
		.replace(/\.(ts|js)$/, ".js");

	if (relativePath.startsWith("../")) {
		return relativePath;
	} else {
		return `./${relativePath}`;
	}
};
