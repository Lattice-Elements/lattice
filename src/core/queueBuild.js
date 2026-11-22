let building = false;
const queue = [];

function build() {
    try {
        building = true;
        while (queue.length) {
            const next = queue.shift();
            next.build();
        }
    } finally {
        building = false;
        queue.splice(0, queue.length);
    }
}

export function queueBuild(presenter) {
    queue.push(presenter);
    if (!building) build();
}
