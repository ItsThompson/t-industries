export enum Direction {
	UP = 0,
	RIGHT = 1,
	DOWN = 2,
	LEFT = 3
}

export interface Segment {
	x: number;
	y: number;
	char: string;
	age: number;
}

export interface Pipe {
	x: number;
	y: number;
	direction: Direction;
	tailLength: number;
	segments: Segment[];
	isPrimary: boolean;
	color: string;
}

export interface PipesConfig {
	cols: number;
	rows: number;
	straightProbability: number;
	minTailLength: number;
	maxTailLength: number;
	grayColor: string;
	primaryColor: string;
}

export interface PipesState {
	pipes: Pipe[];
	config: PipesConfig;
	canAnimate: boolean;
}
