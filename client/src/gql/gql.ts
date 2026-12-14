/* eslint-disable */
import * as types from './graphql';
import type { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';

/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 * Learn more about it here: https://the-guild.dev/graphql/codegen/plugins/presets/preset-client#reducing-bundle-size
 */
type Documents = {
    "\n\tquery Notiser {\n\t\tnotices {\n\t\t\tid\n\t\t\ttitle\n\t\t\tlevel\n\t\t\tstatus\n\t\t\tguideSlug\n\t\t\tbody {\n\t\t\t\tkind\n\t\t\t\truns {\n\t\t\t\t\ttext\n\t\t\t\t\tbold\n\t\t\t\t\titalic\n\t\t\t\t\thref\n\t\t\t\t}\n\t\t\t}\n\t\t}\n\t}\n": typeof types.NotiserDocument,
    "\n\tquery MinaTurer {\n\t\ttours(limit: 200) {\n\t\t\tid\n\t\t\ttitle\n\t\t\tdistanceM\n\t\t\tuser {\n\t\t\t\tid\n\t\t\t}\n\t\t}\n\t}\n": typeof types.MinaTurerDocument,
    "\n\tquery TourDetail($id: ID!) {\n\t\ttour(id: $id) {\n\t\t\tid\n\t\t\ttitle\n\t\t\tdistanceM\n\t\t\tnotes\n\t\t\tuser {\n\t\t\t\tid\n\t\t\t}\n\t\t\tphotos {\n\t\t\t\tid\n\t\t\t\tfilename\n\t\t\t\twidth\n\t\t\t\theight\n\t\t\t}\n\t\t\tlogs {\n\t\t\t\trecordedAt\n\t\t\t\televationM\n\t\t\t\theartRate\n\t\t\t}\n\t\t}\n\t}\n": typeof types.TourDetailDocument,
    "\n\tquery Turlistan {\n\t\ttours(limit: 50) {\n\t\t\tid\n\t\t\ttitle\n\t\t\tdistanceM\n\t\t\tuser {\n\t\t\t\tdisplayName\n\t\t\t}\n\t\t\tguide {\n\t\t\t\ttitle\n\t\t\t}\n\t\t\tphotos {\n\t\t\t\tid\n\t\t\t}\n\t\t}\n\t}\n": typeof types.TurlistanDocument,
    "\n\tquery Startsidan($preview: Boolean) {\n\t\tnotices(preview: $preview) {\n\t\t\tid\n\t\t\ttitle\n\t\t\tlevel\n\t\t\tstatus\n\t\t\tguideSlug\n\t\t\tbody {\n\t\t\t\tkind\n\t\t\t\truns {\n\t\t\t\t\ttext\n\t\t\t\t\tbold\n\t\t\t\t\titalic\n\t\t\t\t\thref\n\t\t\t\t}\n\t\t\t}\n\t\t}\n\t\tguides {\n\t\t\tid\n\t\t\tslug\n\t\t\ttitle\n\t\t\tregion\n\t\t\tdifficulty\n\t\t\texcerpt\n\t\t\tlengthKm\n\t\t}\n\t\tpopularGuides(limit: 6) {\n\t\t\tid\n\t\t\tslug\n\t\t\ttitle\n\t\t\tregion\n\t\t\tdifficulty\n\t\t\texcerpt\n\t\t\tlengthKm\n\t\t}\n\t\tregions\n\t\ttours(limit: 5) {\n\t\t\tid\n\t\t\ttitle\n\t\t\tdistanceM\n\t\t}\n\t}\n": typeof types.StartsidanDocument,
};
const documents: Documents = {
    "\n\tquery Notiser {\n\t\tnotices {\n\t\t\tid\n\t\t\ttitle\n\t\t\tlevel\n\t\t\tstatus\n\t\t\tguideSlug\n\t\t\tbody {\n\t\t\t\tkind\n\t\t\t\truns {\n\t\t\t\t\ttext\n\t\t\t\t\tbold\n\t\t\t\t\titalic\n\t\t\t\t\thref\n\t\t\t\t}\n\t\t\t}\n\t\t}\n\t}\n": types.NotiserDocument,
    "\n\tquery MinaTurer {\n\t\ttours(limit: 200) {\n\t\t\tid\n\t\t\ttitle\n\t\t\tdistanceM\n\t\t\tuser {\n\t\t\t\tid\n\t\t\t}\n\t\t}\n\t}\n": types.MinaTurerDocument,
    "\n\tquery TourDetail($id: ID!) {\n\t\ttour(id: $id) {\n\t\t\tid\n\t\t\ttitle\n\t\t\tdistanceM\n\t\t\tnotes\n\t\t\tuser {\n\t\t\t\tid\n\t\t\t}\n\t\t\tphotos {\n\t\t\t\tid\n\t\t\t\tfilename\n\t\t\t\twidth\n\t\t\t\theight\n\t\t\t}\n\t\t\tlogs {\n\t\t\t\trecordedAt\n\t\t\t\televationM\n\t\t\t\theartRate\n\t\t\t}\n\t\t}\n\t}\n": types.TourDetailDocument,
    "\n\tquery Turlistan {\n\t\ttours(limit: 50) {\n\t\t\tid\n\t\t\ttitle\n\t\t\tdistanceM\n\t\t\tuser {\n\t\t\t\tdisplayName\n\t\t\t}\n\t\t\tguide {\n\t\t\t\ttitle\n\t\t\t}\n\t\t\tphotos {\n\t\t\t\tid\n\t\t\t}\n\t\t}\n\t}\n": types.TurlistanDocument,
    "\n\tquery Startsidan($preview: Boolean) {\n\t\tnotices(preview: $preview) {\n\t\t\tid\n\t\t\ttitle\n\t\t\tlevel\n\t\t\tstatus\n\t\t\tguideSlug\n\t\t\tbody {\n\t\t\t\tkind\n\t\t\t\truns {\n\t\t\t\t\ttext\n\t\t\t\t\tbold\n\t\t\t\t\titalic\n\t\t\t\t\thref\n\t\t\t\t}\n\t\t\t}\n\t\t}\n\t\tguides {\n\t\t\tid\n\t\t\tslug\n\t\t\ttitle\n\t\t\tregion\n\t\t\tdifficulty\n\t\t\texcerpt\n\t\t\tlengthKm\n\t\t}\n\t\tpopularGuides(limit: 6) {\n\t\t\tid\n\t\t\tslug\n\t\t\ttitle\n\t\t\tregion\n\t\t\tdifficulty\n\t\t\texcerpt\n\t\t\tlengthKm\n\t\t}\n\t\tregions\n\t\ttours(limit: 5) {\n\t\t\tid\n\t\t\ttitle\n\t\t\tdistanceM\n\t\t}\n\t}\n": types.StartsidanDocument,
};

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 *
 *
 * @example
 * ```ts
 * const query = graphql(`query GetUser($id: ID!) { user(id: $id) { name } }`);
 * ```
 *
 * The query argument is unknown!
 * Please regenerate the types.
 */
export function graphql(source: string): unknown;

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tquery Notiser {\n\t\tnotices {\n\t\t\tid\n\t\t\ttitle\n\t\t\tlevel\n\t\t\tstatus\n\t\t\tguideSlug\n\t\t\tbody {\n\t\t\t\tkind\n\t\t\t\truns {\n\t\t\t\t\ttext\n\t\t\t\t\tbold\n\t\t\t\t\titalic\n\t\t\t\t\thref\n\t\t\t\t}\n\t\t\t}\n\t\t}\n\t}\n"): (typeof documents)["\n\tquery Notiser {\n\t\tnotices {\n\t\t\tid\n\t\t\ttitle\n\t\t\tlevel\n\t\t\tstatus\n\t\t\tguideSlug\n\t\t\tbody {\n\t\t\t\tkind\n\t\t\t\truns {\n\t\t\t\t\ttext\n\t\t\t\t\tbold\n\t\t\t\t\titalic\n\t\t\t\t\thref\n\t\t\t\t}\n\t\t\t}\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tquery MinaTurer {\n\t\ttours(limit: 200) {\n\t\t\tid\n\t\t\ttitle\n\t\t\tdistanceM\n\t\t\tuser {\n\t\t\t\tid\n\t\t\t}\n\t\t}\n\t}\n"): (typeof documents)["\n\tquery MinaTurer {\n\t\ttours(limit: 200) {\n\t\t\tid\n\t\t\ttitle\n\t\t\tdistanceM\n\t\t\tuser {\n\t\t\t\tid\n\t\t\t}\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tquery TourDetail($id: ID!) {\n\t\ttour(id: $id) {\n\t\t\tid\n\t\t\ttitle\n\t\t\tdistanceM\n\t\t\tnotes\n\t\t\tuser {\n\t\t\t\tid\n\t\t\t}\n\t\t\tphotos {\n\t\t\t\tid\n\t\t\t\tfilename\n\t\t\t\twidth\n\t\t\t\theight\n\t\t\t}\n\t\t\tlogs {\n\t\t\t\trecordedAt\n\t\t\t\televationM\n\t\t\t\theartRate\n\t\t\t}\n\t\t}\n\t}\n"): (typeof documents)["\n\tquery TourDetail($id: ID!) {\n\t\ttour(id: $id) {\n\t\t\tid\n\t\t\ttitle\n\t\t\tdistanceM\n\t\t\tnotes\n\t\t\tuser {\n\t\t\t\tid\n\t\t\t}\n\t\t\tphotos {\n\t\t\t\tid\n\t\t\t\tfilename\n\t\t\t\twidth\n\t\t\t\theight\n\t\t\t}\n\t\t\tlogs {\n\t\t\t\trecordedAt\n\t\t\t\televationM\n\t\t\t\theartRate\n\t\t\t}\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tquery Turlistan {\n\t\ttours(limit: 50) {\n\t\t\tid\n\t\t\ttitle\n\t\t\tdistanceM\n\t\t\tuser {\n\t\t\t\tdisplayName\n\t\t\t}\n\t\t\tguide {\n\t\t\t\ttitle\n\t\t\t}\n\t\t\tphotos {\n\t\t\t\tid\n\t\t\t}\n\t\t}\n\t}\n"): (typeof documents)["\n\tquery Turlistan {\n\t\ttours(limit: 50) {\n\t\t\tid\n\t\t\ttitle\n\t\t\tdistanceM\n\t\t\tuser {\n\t\t\t\tdisplayName\n\t\t\t}\n\t\t\tguide {\n\t\t\t\ttitle\n\t\t\t}\n\t\t\tphotos {\n\t\t\t\tid\n\t\t\t}\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tquery Startsidan($preview: Boolean) {\n\t\tnotices(preview: $preview) {\n\t\t\tid\n\t\t\ttitle\n\t\t\tlevel\n\t\t\tstatus\n\t\t\tguideSlug\n\t\t\tbody {\n\t\t\t\tkind\n\t\t\t\truns {\n\t\t\t\t\ttext\n\t\t\t\t\tbold\n\t\t\t\t\titalic\n\t\t\t\t\thref\n\t\t\t\t}\n\t\t\t}\n\t\t}\n\t\tguides {\n\t\t\tid\n\t\t\tslug\n\t\t\ttitle\n\t\t\tregion\n\t\t\tdifficulty\n\t\t\texcerpt\n\t\t\tlengthKm\n\t\t}\n\t\tpopularGuides(limit: 6) {\n\t\t\tid\n\t\t\tslug\n\t\t\ttitle\n\t\t\tregion\n\t\t\tdifficulty\n\t\t\texcerpt\n\t\t\tlengthKm\n\t\t}\n\t\tregions\n\t\ttours(limit: 5) {\n\t\t\tid\n\t\t\ttitle\n\t\t\tdistanceM\n\t\t}\n\t}\n"): (typeof documents)["\n\tquery Startsidan($preview: Boolean) {\n\t\tnotices(preview: $preview) {\n\t\t\tid\n\t\t\ttitle\n\t\t\tlevel\n\t\t\tstatus\n\t\t\tguideSlug\n\t\t\tbody {\n\t\t\t\tkind\n\t\t\t\truns {\n\t\t\t\t\ttext\n\t\t\t\t\tbold\n\t\t\t\t\titalic\n\t\t\t\t\thref\n\t\t\t\t}\n\t\t\t}\n\t\t}\n\t\tguides {\n\t\t\tid\n\t\t\tslug\n\t\t\ttitle\n\t\t\tregion\n\t\t\tdifficulty\n\t\t\texcerpt\n\t\t\tlengthKm\n\t\t}\n\t\tpopularGuides(limit: 6) {\n\t\t\tid\n\t\t\tslug\n\t\t\ttitle\n\t\t\tregion\n\t\t\tdifficulty\n\t\t\texcerpt\n\t\t\tlengthKm\n\t\t}\n\t\tregions\n\t\ttours(limit: 5) {\n\t\t\tid\n\t\t\ttitle\n\t\t\tdistanceM\n\t\t}\n\t}\n"];

export function graphql(source: string) {
  return (documents as any)[source] ?? {};
}

export type DocumentType<TDocumentNode extends DocumentNode<any, any>> = TDocumentNode extends DocumentNode<  infer TType,  any>  ? TType  : never;