import postcss from 'postcss';
import tailwindcss from 'tailwindcss';
import config from '../../../../tailwind.config.js';
import tokens from '../tokens.css?raw';
import global from '../global.css?raw';
import canvas from '../canvas.css?raw';

const result = await postcss([tailwindcss(config)]).process(
    [tokens, global, canvas].join('\n'),
    { from: undefined },
);
const stylesheet = postcss.parse(result.css);

export function declarationsFor(selector: string): Record<string, string> {
    const declarations: Record<string, string> = {};
    stylesheet.walkRules((rule) => {
        if (!rule.selectors.includes(selector)) return;
        rule.walkDecls((declaration) => {
            declarations[declaration.prop] = declaration.value;
        });
    });
    return declarations;
}

export function canvasTreatmentFor(element: Element | string, pseudo = ''): Record<string, string> {
    const classes = typeof element === 'string' ? element.split(/\s+/) : Array.from(element.classList);
    return Object.assign({}, ...classes.filter((name) => name.startsWith('canvas-')).map(
        (name) => resolvedTreatment(`.${name}${pseudo}`),
    ));
}

export function resolvedTreatment(selector: string): Record<string, string> {
    const variables = declarationsFor(':root');
    function resolve(value: string): string {
        return value.replace(/var\((--[\w-]+)\)/g, (_, name: string) => {
            return variables[name] ? resolve(variables[name]) : `var(${name})`;
        });
    }
    return Object.fromEntries(Object.entries(declarationsFor(selector)).map(
        ([property, value]) => [property, resolve(value)],
    ));
}
