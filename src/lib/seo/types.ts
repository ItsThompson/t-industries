export interface JsonLdNode {
	'@type': string;
	'@id'?: string;
	[key: string]: unknown;
}

export interface JsonLdGraph {
	'@context': 'https://schema.org';
	'@graph': JsonLdNode[];
}
