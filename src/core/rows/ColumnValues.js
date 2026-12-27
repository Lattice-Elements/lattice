const UNSET = Symbol('unset');

export default class ColumnValues {
    #values = new WeakMap();

    valueOf(column, index, item) {
        const values = this.#valuesOf(column, index);
        if (values[index] === UNSET) values[index] = column.dataOf(item);
        return values[index];
    }

    #valuesOf(column, index) {
        const values = this.#values.get(column) ?? this.#create(column);
        while (values.length <= index) values.push(UNSET);
        return values;
    }

    #create(column) {
        const values = [];
        this.#values.set(column, values);
        return values;
    }
}
