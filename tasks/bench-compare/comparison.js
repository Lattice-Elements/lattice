import { greaterPValue, median } from './statistics.js';
import { classify } from './verdicts.js';

export class Comparison {
    constructor({ name, iterations, base, head, baseError, options }) {
        Object.assign(this, { name, iterations, base, head, baseError });
        this.verdict = classify(this, options);
    }

    get baseMedian() {
        return median(this.base);
    }

    get headMedian() {
        return median(this.head);
    }

    get ratio() {
        return this.headMedian / this.baseMedian;
    }

    get slowerPValue() {
        return greaterPValue(this.head, this.base);
    }

    get fasterPValue() {
        return greaterPValue(this.base, this.head);
    }

    toJSON() {
        return {
            name: this.name,
            verdict: this.verdict.id,
            iterations: this.iterations,
            baseMedian: this.baseMedian,
            headMedian: this.headMedian,
            ratio: this.ratio,
            slowerPValue: this.slowerPValue,
            baseError: this.baseError,
            base: this.base,
            head: this.head
        };
    }
}
