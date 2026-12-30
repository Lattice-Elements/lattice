import SpinnerPart from '../parts/SpinnerPart.js';
import togglesParts from './factories/togglesParts.js';

function isLoading() {
    return this.loading;
}

const Spinner = togglesParts({ id: 'Spinner' }, [SpinnerPart], isLoading, ['loading']);

export default Spinner;
